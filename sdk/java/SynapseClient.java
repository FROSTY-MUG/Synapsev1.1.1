// Synapse OS Java Client Example (Java 11+ HttpClient)
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

public class SynapseClient {
    public static void main(String[] args) throws Exception {
        String baseUrl = System.getenv().getOrDefault("SYNAPSE_URL", "http://localhost:3000");
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest req = HttpRequest.newBuilder()
            .uri(URI.create(baseUrl + "/api/market/quote?symbol=AAPL"))
            .GET()
            .build();
        HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());
        System.out.println(res.body());
    }
}
