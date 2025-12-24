import { NextResponse } from "next/server";

// Simple Prometheus metrics endpoint
export async function GET() {
  try {
    const metrics = [
      "# HELP http_requests_total Total number of HTTP requests",
      "# TYPE http_requests_total counter",
      `http_requests_total{method="GET",status="200"} 0`,
      "",
      "# HELP http_request_duration_seconds Duration of HTTP requests in seconds",
      "# TYPE http_request_duration_seconds histogram",
      `http_request_duration_seconds_bucket{le="0.1"} 0`,
      `http_request_duration_seconds_bucket{le="0.5"} 0`,
      `http_request_duration_seconds_bucket{le="1"} 0`,
      `http_request_duration_seconds_bucket{le="+Inf"} 0`,
      "",
      "# HELP nodejs_heap_size_total_bytes Process heap size from node.js",
      "# TYPE nodejs_heap_size_total_bytes gauge",
      `nodejs_heap_size_total_bytes ${process.memoryUsage().heapTotal}`,
      "",
      "# HELP nodejs_heap_size_used_bytes Process heap size used from node.js",
      "# TYPE nodejs_heap_size_used_bytes gauge",
      `nodejs_heap_size_used_bytes ${process.memoryUsage().heapUsed}`,
      "",
      "# HELP nodejs_external_memory_bytes Node.js external memory size",
      "# TYPE nodejs_external_memory_bytes gauge",
      `nodejs_external_memory_bytes ${process.memoryUsage().external}`,
      "",
      "# HELP process_cpu_user_seconds_total Total user CPU time spent in seconds",
      "# TYPE process_cpu_user_seconds_total counter",
      "process_cpu_user_seconds_total 0",
      "",
      "# HELP process_cpu_system_seconds_total Total system CPU time spent in seconds",
      "# TYPE process_cpu_system_seconds_total counter",
      "process_cpu_system_seconds_total 0",
    ].join("\n");

    return new NextResponse(metrics, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; version=0.0.4",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to generate metrics" },
      { status: 500 }
    );
  }
}
