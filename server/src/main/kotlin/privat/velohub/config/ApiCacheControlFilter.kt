package privat.velohub.config

import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.web.filter.OncePerRequestFilter

class ApiCacheControlFilter : OncePerRequestFilter() {

    override fun shouldNotFilter(request: HttpServletRequest): Boolean {
        return request.method != "GET" || !request.requestURI.startsWith("/api/")
    }

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        filterChain: FilterChain
    ) {
        val uri = request.requestURI

        val cacheControl = when {
            uri.contains("/itinerary") || uri.contains("/stats") ->
                "public, max-age=20, stale-while-revalidate=60"
            uri.endsWith("/trips") || uri.contains("/basecamps") || uri.contains("/transfers") ->
                "public, max-age=60, stale-while-revalidate=120"
            else ->
                "public, max-age=30, stale-while-revalidate=60"
        }

        response.setHeader("Cache-Control", cacheControl)
        filterChain.doFilter(request, response)
    }
}

