#include <drogon/drogon.h>
#include <map>
#include <memory>
#include <random>
#include <string>
#include <vector>

using namespace drogon;
using namespace drogon::orm;

namespace {
HttpResponsePtr jsonResponse(const Json::Value& body, HttpStatusCode status = k200OK) {
    auto response = HttpResponse::newHttpResponse();
    response->setStatusCode(status);
    response->addHeader("Access-Control-Allow-Origin", "http://localhost:5173");
    response->addHeader("Access-Control-Allow-Headers", "Content-Type");
    response->addHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    response->setContentTypeCode(CT_APPLICATION_JSON);
    response->setBody(body.toStyledString());
    return response;
}

Json::Value errorBody(const std::string& message) {
    Json::Value body;
    body["error"] = message;
    return body;
}
}

int main() {
    app().loadConfigFile("config.json");

    app().registerHandler("/api/menu", [](const HttpRequestPtr&, std::function<void(const HttpResponsePtr&)>&& callback) {
        auto responder = std::make_shared<std::function<void(const HttpResponsePtr&)>>(std::move(callback));
        app().getDbClient()->execSqlAsync(
            "SELECT m.id, m.name, m.description, m.price, m.image_url, c.name AS category, m.is_featured "
            "FROM menu_items m JOIN categories c ON c.id = m.category_id WHERE m.is_available = TRUE ORDER BY m.id",
            [responder](const Result& result) {
                Json::Value body;
                body["items"] = Json::arrayValue;
                for (const auto& row : result) {
                    Json::Value item;
                    item["id"] = row["id"].as<int>();
                    item["name"] = row["name"].as<std::string>();
                    item["description"] = row["description"].as<std::string>();
                    item["price"] = row["price"].as<double>();
                    item["image_url"] = row["image_url"].as<std::string>();
                    item["category"] = row["category"].as<std::string>();
                    item["is_featured"] = row["is_featured"].as<bool>();
                    body["items"].append(item);
                }
                (*responder)(jsonResponse(body));
            },
            [responder](const DrogonDbException& exception) {
                (*responder)(jsonResponse(errorBody(exception.base().what()), k500InternalServerError));
            });
    }, {Get});

    app().registerHandler("/api/categories", [](const HttpRequestPtr&, std::function<void(const HttpResponsePtr&)>&& callback) {
        auto responder = std::make_shared<std::function<void(const HttpResponsePtr&)>>(std::move(callback));
        app().getDbClient()->execSqlAsync(
            "SELECT name FROM categories ORDER BY id",
            [responder](const Result& result) {
                Json::Value body(Json::arrayValue);
                for (const auto& row : result) body.append(row["name"].as<std::string>());
                (*responder)(jsonResponse(body));
            },
            [responder](const DrogonDbException& exception) {
                (*responder)(jsonResponse(errorBody(exception.base().what()), k500InternalServerError));
            });
    }, {Get});

    app().registerHandler("/api/orders", [](const HttpRequestPtr& request, std::function<void(const HttpResponsePtr&)>&& callback) {
        const auto payload = request->getJsonObject();
        if (!payload || !(*payload).isMember("name") || !(*payload).isMember("phone") ||
            !(*payload).isMember("address") || !(*payload).isMember("items") ||
            !(*payload)["items"].isArray() || (*payload)["items"].empty()) {
            callback(jsonResponse(errorBody("Name, phone, address and at least one item are required."), k400BadRequest));
            return;
        }

        std::string itemIds = "{";
        for (const auto& item : (*payload)["items"]) {
            if (!item.isMember("menu_item_id") || !item.isMember("quantity") ||
                item["menu_item_id"].asInt() <= 0 || item["quantity"].asInt() <= 0) {
                callback(jsonResponse(errorBody("Each item needs a positive menu_item_id and quantity."), k400BadRequest));
                return;
            }
            if (itemIds.size() > 1) itemIds += ",";
            itemIds += std::to_string(item["menu_item_id"].asInt());
        }
        itemIds += "}";

        auto responder = std::make_shared<std::function<void(const HttpResponsePtr&)>>(std::move(callback));
        app().getDbClient()->execSqlAsync(
            "SELECT id, price FROM menu_items WHERE is_available = TRUE AND id = ANY($1::int[])",
            [payload, responder](const Result& result) {
                std::map<int, double> prices;
                for (const auto& row : result) prices[row["id"].as<int>()] = row["price"].as<double>();
                double subtotal = 0;
                for (const auto& item : (*payload)["items"]) {
                    const auto id = item["menu_item_id"].asInt();
                    if (!prices.count(id)) {
                        (*responder)(jsonResponse(errorBody("One or more menu items are unavailable."), k400BadRequest));
                        return;
                    }
                    subtotal += prices[id] * item["quantity"].asInt();
                }
                const double deliveryFee = 199;
                const double total = subtotal + deliveryFee;
                const auto payment = (*payload)["payment_method"].asString();
                if (payment != "cod" && payment != "card") {
                    (*responder)(jsonResponse(errorBody("Payment method must be cod or card."), k400BadRequest));
                    return;
                }
                app().getDbClient()->execSqlAsync(
                    "INSERT INTO orders (customer_name, phone, delivery_address, instructions, payment_method, subtotal, delivery_fee, total) "
                    "VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id",
                    [payload, responder, subtotal, deliveryFee, total](const Result& orderResult) {
                        const auto orderId = orderResult[0]["id"].as<long long>();
                        std::string ids = "{";
                        std::string quantities = "{";
                        for (const auto& item : (*payload)["items"]) {
                            if (ids.size() > 1) {
                                ids += ",";
                                quantities += ",";
                            }
                            ids += std::to_string(item["menu_item_id"].asInt());
                            quantities += std::to_string(item["quantity"].asInt());
                        }
                        ids += "}";
                        quantities += "}";
                        app().getDbClient()->execSqlAsync(
                            "INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, item_total) "
                            "SELECT $1, m.id, x.quantity, m.price, m.price * x.quantity "
                            "FROM menu_items m JOIN unnest($2::int[], $3::int[]) AS x(menu_id, quantity) ON x.menu_id = m.id",
                            [responder, orderId](const Result&) {
                                Json::Value body;
                                body["order_id"] = "SB-" + std::to_string(orderId);
                                body["status"] = "confirmed";
                                body["estimated_delivery"] = "30-45 minutes";
                                (*responder)(jsonResponse(body));
                            },
                            [responder](const DrogonDbException& exception) {
                                (*responder)(jsonResponse(errorBody(exception.base().what()), k500InternalServerError));
                            },
                            orderId, ids, quantities);
                    },
                    [responder](const DrogonDbException& exception) {
                        (*responder)(jsonResponse(errorBody(exception.base().what()), k500InternalServerError));
                    },
                    (*payload)["name"].asString(), (*payload)["phone"].asString(),
                    (*payload)["address"].asString(), (*payload)["instructions"].asString(),
                    payment, subtotal, deliveryFee, total);
            },
            [responder](const DrogonDbException& exception) {
                (*responder)(jsonResponse(errorBody(exception.base().what()), k500InternalServerError));
            },
            itemIds);
    }, {Post});

    app().registerHandler("/api/orders", [](const HttpRequestPtr&, std::function<void(const HttpResponsePtr&)>&& callback) {
        callback(jsonResponse(Json::Value(), k200OK));
    }, {Options});

    app().run();
}
