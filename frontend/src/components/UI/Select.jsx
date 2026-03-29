import React from 'react';

const Select = ({ label, id, options = [], className = '', ...props }) => {
    const selectId = id || `select-${Math.random().toString(36).substring(2, 9)}`;

    return (
        <div className="form-group">
            {label && <label htmlFor={selectId}>{label}:</label>}
            <select 
                id={selectId} 
                className={`select-field ${className}`} 
                {...props}
            >
                {options.map((option, index) => (
                    <option key={index} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default Select;