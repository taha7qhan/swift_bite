cmake_minimum_required(VERSION 3.20)
project(swiftbite_backend LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
find_package(Drogon CONFIG REQUIRED)
add_executable(swiftbite main.cpp)
target_link_libraries(swiftbite PRIVATE Drogon::Drogon)
configure_file(config.json config.json COPYONLY)
add_custom_command(TARGET swiftbite POST_BUILD
    COMMAND ${CMAKE_COMMAND} -E copy_if_different
        "${CMAKE_CURRENT_SOURCE_DIR}/config.json"
        "$<TARGET_FILE_DIR:swiftbite>/config.json")
