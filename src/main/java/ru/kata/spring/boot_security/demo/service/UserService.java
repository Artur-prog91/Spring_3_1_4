package ru.kata.spring.boot_security.demo.service;


import ru.kata.spring.boot_security.demo.model.User;

import java.util.List;

public interface UserService {

     User findById(Long id);

     List<User> getUser();

     User saveUser(User user);

     User updateUser(Long id, User userDetails);

     void deleteUser(Long id);

}
