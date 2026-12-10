package com.issuetracker.backend.config;

import com.issuetracker.backend.entity.Category;
import com.issuetracker.backend.entity.Department;
import com.issuetracker.backend.entity.Role;
import com.issuetracker.backend.entity.User;
import com.issuetracker.backend.repository.CategoryRepository;
import com.issuetracker.backend.repository.DepartmentRepository;
import com.issuetracker.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed-password:}")
    private String seedPassword;

    public DataInitializer(DepartmentRepository departmentRepository,
                           CategoryRepository categoryRepository,
                           UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.departmentRepository = departmentRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (departmentRepository.count() == 0) {
            departmentRepository.saveAll(List.of(
                    new Department("IT Support", "Hardware, software, and workplace IT issues"),
                    new Department("Engineering", "Backend, frontend, and application bugs"),
                    new Department("HR & Payroll", "Payroll, onboarding, and employee portal"),
                    new Department("Infrastructure", "Network, VPN, cloud, and server access")
            ));
        }

        if (categoryRepository.count() == 0) {
            categoryRepository.saveAll(List.of(
                    new Category("Software Bug", "Application errors, crashes, or unexpected behavior"),
                    new Category("Network & VPN", "Connectivity, Wi-Fi, and VPN issues"),
                    new Category("Access & Permissions", "Login, account lockouts, and role permissions"),
                    new Category("Hardware", "Laptop, monitor, and peripheral problems"),
                    new Category("UI / UX", "Layout, display, or usability issues")
            ));
        }

        if (userRepository.count() == 0 && seedPassword != null && !seedPassword.isBlank()) {
            Department it = departmentRepository.findByNameIgnoreCase("IT Support").orElse(null);
            Department eng = departmentRepository.findByNameIgnoreCase("Engineering").orElse(null);

            User admin = new User();
            admin.setFullName("System Admin");
            admin.setEmail("admin@issuetracker.com");
            admin.setPassword(passwordEncoder.encode(seedPassword));
            admin.setRole(Role.ADMIN);
            admin.setDepartment(it);

            User dev = new User();
            dev.setFullName("Arjun Developer");
            dev.setEmail("dev@issuetracker.com");
            dev.setPassword(passwordEncoder.encode(seedPassword));
            dev.setRole(Role.DEVELOPER);
            dev.setDepartment(eng);

            User emp = new User();
            emp.setFullName("Priya Employee");
            emp.setEmail("employee@issuetracker.com");
            emp.setPassword(passwordEncoder.encode(seedPassword));
            emp.setRole(Role.EMPLOYEE);
            emp.setDepartment(it);

            userRepository.saveAll(List.of(admin, dev, emp));
        }
    }
}