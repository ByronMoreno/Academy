package edu.yavirac.plpgsqlacademy.config;

import edu.yavirac.plpgsqlacademy.auth.Role;
import edu.yavirac.plpgsqlacademy.auth.User;
import edu.yavirac.plpgsqlacademy.auth.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String teacherEmail;
    private final String teacherPassword;
    private final String teacherName;

    public DataSeeder(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.default-teacher.email:docente@yavirac.edu.ec}") String teacherEmail,
            @Value("${app.default-teacher.password:Docente2026!}") String teacherPassword,
            @Value("${app.default-teacher.full-name:Prof. Administración PostgreSQL}") String teacherName
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.teacherEmail = teacherEmail;
        this.teacherPassword = teacherPassword;
        this.teacherName = teacherName;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!userRepository.existsByEmailIgnoreCase(teacherEmail)) {
            User teacher = new User();
            teacher.setEmail(teacherEmail.trim().toLowerCase());
            teacher.setFullName(teacherName);
            teacher.setPasswordHash(passwordEncoder.encode(teacherPassword));
            teacher.setRole(Role.TEACHER);
            teacher.setActive(true);
            userRepository.save(teacher);
            log.info("Cuenta docente inicial creada: {}", teacher.getEmail());
        }

        // Cuenta estudiante de demostración para pruebas rápidas
        String demoStudentEmail = "estudiante@yavirac.edu.ec";
        if (!userRepository.existsByEmailIgnoreCase(demoStudentEmail)) {
            User student = new User();
            student.setEmail(demoStudentEmail);
            student.setFullName("Carlos Estudiante Demo");
            student.setPasswordHash(passwordEncoder.encode("Estudiante2026!"));
            student.setRole(Role.STUDENT);
            student.setActive(true);
            userRepository.save(student);
            log.info("Cuenta estudiante demo creada: {}", student.getEmail());
        }
    }
}
