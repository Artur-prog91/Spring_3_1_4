package ru.kata.spring.boot_security.demo.controller;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.service.RoleService;
import ru.kata.spring.boot_security.demo.service.UserService;


import java.util.List;


@Controller
@RequestMapping("/admin")
public class AdminController {

    private final UserService userService;
    private final RoleService roleService;

    @Autowired
    public AdminController(UserService userService, RoleService roleService) {
        this.userService = userService;
        this.roleService = roleService;
    }

    @GetMapping
    public String showListUsers(@AuthenticationPrincipal User user, Model model) {
        model.addAttribute("user", user);
        model.addAttribute("users", userService.getUser());
        model.addAttribute("allRoles", roleService.getAllRoles());
        return "admin";
    }

    @GetMapping("/new")
    public String showNewUserForm(Model model) {
        model.addAttribute("user", new User());
        model.addAttribute("allRoles", roleService.getAllRoles());
        return "add";
    }

    @PostMapping("/add")
    public String createUser(@RequestParam ("name") String name,
                             @RequestParam ("surname") String surname,
                             @RequestParam ("age") int age,
                             @RequestParam ("email") String email,
                             @RequestParam ("password") String password,
                             @RequestParam ("roles") List<String>roleName) {
        userService.saveUser(name, surname, age, email, password, roleName);
        return "redirect:/admin";
    }

    @GetMapping("/edit")
    public String showEditUserForm(@RequestParam ("id") Long id, Model model) {
        User user = userService.findById(id);
        model.addAttribute("user", user);
        model.addAttribute("allRoles", roleService.getAllRoles());
            return "update";
    }

    @PostMapping("/update")
    public String updateUser(@RequestParam ("id") Long id,
                             @RequestParam ("name") String name,
                             @RequestParam ("surname") String surname,
                             @RequestParam ("age") int age,
                             @RequestParam ("email") String email,
                             @RequestParam (value = "password", required = false) String password,
                             @RequestParam (value = "roles", required = false) List<String> roleName) {
        userService.updateUser(id, name, surname, age, email, password, roleName);
        return "redirect:/admin";
    }

    @PostMapping("/delete")
    public String deleteUser(@RequestParam ("id") Long id) {
        userService.deleteUser(id);
        return "redirect:/admin";
    }
}
