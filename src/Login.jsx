import React, { useEffect, useState } from 'react';
import { api } from './api.jsx';
import { Form } from './Form.jsx';
import { InlineMessage } from './InlineMessage.jsx';
import apiGetMessage from './apiGetMessage.jsx';
import { BUTTON_PRIMARY_CLASS, CONTAINER_FIXED_ON_CENTER, SCAN_FIELD_SIZE_AND_LOOK, SCAN_FIELD_SIZE_AND_LOOK_LABEL } from './ConstClasses.jsx';

function InputText({ autofocus,
    submitElementKey, className, type, defaultValue, placeholder, onChange,
    maxLength, children, inputGroupClassName = ''
}) {
    submitElementKey = submitElementKey || ''
    maxLength = maxLength || 100


    return <div key={submitElementKey} className={className || ''}>
        <label htmlFor={submitElementKey} className={`${SCAN_FIELD_SIZE_AND_LOOK_LABEL}`}>
            {children}
        </label>
        <div className={inputGroupClassName}>
            <input id={submitElementKey} className={`${SCAN_FIELD_SIZE_AND_LOOK}`} type={type} name={submitElementKey} onChange={e => {
                onChange && onChange(e)
            }} maxLength={maxLength} placeholder={placeholder || ''} defaultValue={defaultValue || ''} autoComplete={'off'} autoFocus={autofocus || false} />
        </div>
    </div >
}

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
        <div className={`vw-100 vh-100`}>
            {inlineMessage.message ? (<InlineMessage message={inlineMessage.message} type={inlineMessage.type} setMessage={setInlineMessage} />) : (<></>)}
            <div className={`d-flex flex-column ${CONTAINER_FIXED_ON_CENTER} translate-middle scan-wrap`}>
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
                    <div className='my-4 d-flex'>
                        <button type='submit' className={`${BUTTON_PRIMARY_CLASS} mx-auto w-50`}>
                            Log In
                        </button>
                    </div>
                </Form>
            </div>
        </div>
    );
}
