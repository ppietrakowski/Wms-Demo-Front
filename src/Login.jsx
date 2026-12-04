import React, { useEffect, useState } from 'react';
import { api } from './api.jsx';
import { Form } from './Form.jsx';
import InputText from './InputText.jsx';
import { InlineMessage } from './InlineMessage.jsx';
import apiGetMessage from './apiGetMessage.jsx';


export function Login({ onLoginSuccess, onLoginFailure }) {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [inlineMessage, setInlineMessage] = React.useState({ type: '' })

    const handleLogin = async (e) => {
        try {
            // ask for token
            await api.post('token/', credentials);
            // receive user information from authuser
            const user = await api.get('authuser/');

            onLoginSuccess(user.data)
        } catch (err) {
            setInlineMessage({
                message: `${apiGetMessage(err)}`,
                type: 'danger'
            })
            onLoginFailure && onLoginFailure(err)
        }
    };


    return (
        <div className='d-flex flex-column position-fixed start-50 translate-middle top-50 scan-wrap fs-4 '>
            {inlineMessage.message ? (<InlineMessage message={inlineMessage.message} type={inlineMessage.type} setMessage={setInlineMessage} />) : (<></>)}
            <Form submitCallback={handleLogin} positionedAtCentered={true}>
                <InputText
                    type="text"
                    placeholder="Username"
                    className='mt-4'
                    autofocus={true}
                    onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}>
                    Enter Username
                </InputText>
                <InputText
                    type="password"
                    placeholder="Password"
                    className='mt-4'
                    onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}>
                    Enter password
                </InputText>
                <div className='my-4 d-flex w-100'>
                    <button type='submit' className='mx-auto btn btn-primary w-50'>
                        Log In
                    </button>
                </div>
            </Form >
        </div>
    );
}
