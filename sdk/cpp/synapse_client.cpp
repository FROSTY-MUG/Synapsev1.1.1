// Synapse OS C++ Client Example (libcurl)
// Compile: g++ -std=c++17 synapse_client.cpp -lcurl -o synapse_client
#include <iostream>
#include <curl/curl.h>

int main() {
    CURL* curl = curl_easy_init();
    if (curl) {
        curl_easy_setopt(curl, CURLOPT_URL, "http://localhost:3000/api/market/quote?symbol=AAPL");
        CURLcode res = curl_easy_perform(curl);
        if (res != CURLE_OK) std::cerr << curl_easy_strerror(res) << std::endl;
        curl_easy_cleanup(curl);
    }
    return 0;
}
