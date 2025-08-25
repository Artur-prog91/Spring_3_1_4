package ru.kata.spring.boot_security.demo.dao;

import ru.kata.spring.boot_security.demo.model.User;

import java.util.List;

public interface UserDao {

    User findById(Long id);

    List<User> getUser();

    void saveUser(User user);

    void updateUser(User user);

    void deleteUser(Long id);

    User findByEmailWithRoles(String email);

}
