import React from 'react';

const Input = ({ label, id, type = 'text', className = '', ...props }) => {
    const inputId = id || `input-${Math.random().toString(36).substring(2, 9)}`;

    return (
        <div className="form-group">
            {label && <label htmlFor={inputId}>{label}:</label>}
            <input
                id={inputId}
                type={type}
                className={`input-field ${className}`}
                {...props}
            />
        </div>
    );
};

export default Input;