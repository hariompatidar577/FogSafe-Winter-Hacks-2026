package fogsafe;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.concurrent.Executors;

public class App {
    public static void main(String[] args) throws IOException {
        int port = args.length > 0 ? Integer.parseInt(args[0]) : 8080;
        String host = System.getenv().getOrDefault("FOGSAFE_HOST", "127.0.0.1");
        HttpServer server = HttpServer.create(new InetSocketAddress(host, port), 0);
        server.createContext("/", App::handle);
        server.setExecutor(Executors.newFixedThreadPool(8));
        server.start();
        System.out.println("FogSafe: http://" + host + ":" + port);
        System.out.println("Java runtime: " + System.getProperty("java.vendor") + " | " + System.getProperty("java.runtime.version"));
    }

    private static void handle(HttpExchange exchange) throws IOException {
        try {
            if (!exchange.getRequestMethod().equals("GET")) {
                send(exchange, 405, "text/plain", "Method not allowed".getBytes(StandardCharsets.UTF_8));
                return;
            }
            exchange.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
            exchange.getResponseHeaders().set("Cache-Control", "no-store");
            String path = exchange.getRequestURI().getPath();
            switch (path) {
                case "/api/assess" -> {
                    String query = exchange.getRequestURI().getRawQuery();
                    if (query == null || !query.startsWith("visibility=") || query.contains("&"))
                        throw new IllegalArgumentException("Provide visibility in metres.");
                    double metres = Double.parseDouble(URLDecoder.decode(query.substring(11), StandardCharsets.UTF_8));
                    Risk risk = Risk.assess(metres);
                    json(exchange, 200, "{\"level\":" + quote(risk.level()) + ",\"title\":" + quote(risk.title()) + ",\"advice\":" + quote(risk.advice()) + "}");
                }
                case "/api/runtime" -> json(exchange, 200, "{\"vendor\":" + quote(System.getProperty("java.vendor")) + ",\"version\":" + quote(System.getProperty("java.runtime.version")) + "}");
                case "/" -> asset(exchange, "index.html", "text/html; charset=utf-8");
                case "/style.css" -> asset(exchange, "style.css", "text/css; charset=utf-8");
                case "/app.js" -> asset(exchange, "app.js", "application/javascript; charset=utf-8");
                default -> json(exchange, 404, "{\"error\":\"Not found\"}");
            }
        } catch (IllegalArgumentException ex) {
            json(exchange, 400, "{\"error\":\"Invalid visibility. Enter a number from 0 to 100000 metres.\"}");
        } finally { exchange.close(); }
    }

    private static void asset(HttpExchange exchange, String name, String contentType) throws IOException {
        Path path = Path.of("src", "main", "resources", "public", name);
        send(exchange, 200, contentType, Files.readAllBytes(path));
    }
    private static String quote(String value) {
        return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"").replace("\r", "\\r").replace("\n", "\\n") + "\"";
    }
    private static void json(HttpExchange exchange, int status, String body) throws IOException {
        send(exchange, status, "application/json; charset=utf-8", body.getBytes(StandardCharsets.UTF_8));
    }
    private static void send(HttpExchange exchange, int status, String type, byte[] body) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", type);
        exchange.sendResponseHeaders(status, body.length);
        exchange.getResponseBody().write(body);
    }
}
