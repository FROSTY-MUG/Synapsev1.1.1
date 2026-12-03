// Synapse OS C# Client Example (.NET 8+)
using System;
using System.Net.Http;
using System.Threading.Tasks;

class SynapseClient {
    static async Task Main() {
        using var client = new HttpClient();
        var baseUrl = Environment.GetEnvironmentVariable("SYNAPSE_URL") ?? "http://localhost:3000";
        var json = await client.GetStringAsync($"{baseUrl}/api/market/quote?symbol=AAPL");
        Console.WriteLine(json);
    }
}
