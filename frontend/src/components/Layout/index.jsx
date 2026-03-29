import React from 'react';
import Header from './Header';

const Layout = ({ children, pageTitle }) => {
    return (
        <div className="app-layout">
            <Header title={pageTitle} />
            <main className="container">
                {children}
            </main>
        </div>
    );
};

export default Layout;