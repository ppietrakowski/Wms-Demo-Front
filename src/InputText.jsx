
/** Scan ID button on center just to normalize first ones inputs in various apps */
export default function InputText({ autofocus,
    submitElementKey, className, type, defaultValue, placeholder, onChange,
    maxLength, children, inputGroupClassName = ''
}) {
    submitElementKey = submitElementKey || ''
    maxLength = maxLength || 100


    return <div key={submitElementKey} className={className || ''}>
        <label htmlFor={submitElementKey} className="form-label text-center w-100">
            {children}
        </label>
        <div className={inputGroupClassName}>
            <input id={submitElementKey} className="form-control form-control-lg fs-3" type={type} name={submitElementKey} onChange={e => {
                onChange && onChange(e)
            }} maxLength={maxLength} placeholder={placeholder || ''} defaultValue={defaultValue || ''} autoComplete={'off'} autoFocus={autofocus || false} />
        </div>
    </div >
}