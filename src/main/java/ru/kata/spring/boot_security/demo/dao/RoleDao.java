package ru.kata.spring.boot_security.demo.dao;

import ru.kata.spring.boot_security.demo.model.Role;

import java.util.List;
import java.util.Set;

public interface RoleDao {

    Set<Role> getAllRoles();

    Role getRoleByName(String role);

    Set<Role> getRolesByName(List<String> roleName);
}
