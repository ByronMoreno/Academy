package edu.yavirac.plpgsqlacademy;

import edu.yavirac.plpgsqlacademy.config.SandboxProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(SandboxProperties.class)
public class PlpgsqlAcademyApplication {
    public static void main(String[] args) {
        SpringApplication.run(PlpgsqlAcademyApplication.class, args);
    }
}
