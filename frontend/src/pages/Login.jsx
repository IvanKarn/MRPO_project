import React, { useState } from 'react';
import { AuthAPI } from '../api/services';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);

    const { loginUser, setGuest } = useAuth(); 

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await AuthAPI.login({ login, password });
            loginUser(response.user);
        } catch (err) {
            setError('Неверный логин или пароль');
        }
    };

    return (
        <div className="auth-form">
            <h2 style={{ textAlign: 'center' }}>Окно входа</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Логин:</label>
                    <input 
                        type="text" 
                        placeholder="Введите логин" 
                        value={login}
                        onChange={(e) => setLogin(e.target.value)}
                        required
                    />
                </div>
                <div className="form-group">
                    <label>Пароль:</label>
                    <input 
                        type="password" 
                        placeholder="Введите пароль" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                {error && <p style={{ color: 'red' }}>{error}</p>}
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <button type="submit" className="btn">Войти</button>
                    <button type="button" className="btn" onClick={setGuest}>
                        Войти как гость
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Login;