package ru.kata.spring.boot_security.demo.dao;

import org.springframework.stereotype.Repository;
import ru.kata.spring.boot_security.demo.model.Role;

import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Repository
public class RoleDaoImpl implements RoleDao {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public Set<Role> getAllRoles() {
        List<Role> roleList = entityManager.createQuery("SELECT r FROM Role r ", Role.class).getResultList();
        return new HashSet<>(roleList);
    }

    @Override
    public Role getRoleByName(String role) {
        return entityManager.createQuery("SELECT r from Role r where r.role=:role", Role.class)
                .setParameter("role", role).getSingleResult();
    }

    @Override
    public Set<Role> getRolesByName(List<String> roleName) {
        Set<Role> roles = new HashSet<>();
        for (String role : roleName) {
            roles.add(getRoleByName(role));
        }
        return roles;
    }
}
