import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logoUrl from '../../assets/Icon.png';

const Header = ({ title }) => {
    const { user, logoutUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logoutUser(); // Очищаем localStorage и стейт
        navigate('/'); // Возвращаем на окно авторизации
    };

    return (
        <header>
            <div className="logo-container">
                <img src={logoUrl} alt="Логотип ООО Обувь" />
                <h2>{title}</h2>
            </div>

            <div className="user-info">
                {user ? (
                    <>
                        <span>{user.fullName} ({user.roleName || user.role.role_name})</span>
                        <button className="btn" onClick={handleLogout}>Выход</button>
                    </>
                ) : (
                    <button className="btn" onClick={() => navigate('/')}>Войти</button>
                )}
            </div>
        </header>
    );
};

export default Header;