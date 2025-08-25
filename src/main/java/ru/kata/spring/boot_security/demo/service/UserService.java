package ru.kata.spring.boot_security.demo.service;


import ru.kata.spring.boot_security.demo.model.User;

import java.util.List;

public interface UserService {

     User findById(Long id);

     List<User> getUser();

     void saveUser(String name, String surname, int age, String email, String password, List<String> roleName);

     void updateUser(Long id, String name, String surname, int age, String email, String password, List<String> roleName);

     void deleteUser(Long id);

}
