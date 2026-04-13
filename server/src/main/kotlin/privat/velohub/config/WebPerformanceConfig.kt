package privat.velohub.config

import org.springframework.boot.web.servlet.FilterRegistrationBean
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.filter.ShallowEtagHeaderFilter

@Configuration
class WebPerformanceConfig {

    @Bean
    fun shallowEtagFilter(): FilterRegistrationBean<ShallowEtagHeaderFilter> {
        val filter = FilterRegistrationBean(ShallowEtagHeaderFilter())
        filter.addUrlPatterns("/api/*")
        filter.setName("shallowEtagFilter")
        filter.order = 1
        return filter
    }

    @Bean
    fun apiCacheControlFilter(): FilterRegistrationBean<ApiCacheControlFilter> {
        val filter = FilterRegistrationBean(ApiCacheControlFilter())
        filter.addUrlPatterns("/api/*")
        filter.setName("apiCacheControlFilter")
        filter.order = 2
        return filter
    }
}


