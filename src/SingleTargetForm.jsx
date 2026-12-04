import { SCAN_FIELD_SIZE_AND_LOOK, SCAN_FIELD_SIZE_AND_LOOK_LABEL } from "./ConstClasses.jsx"
import { Form } from "./Form.jsx"

export default function SingleTargetForm({ submit, classes, children, name, maxLength = 12 }) {
    return <Form submitCallback={submit} className={`scan-wrap ${classes}`}>
        <label htmlFor={'ship-id'} className={`${SCAN_FIELD_SIZE_AND_LOOK_LABEL}`}>
            {children}
        </label>
        <input id={'field-id'} className={`${SCAN_FIELD_SIZE_AND_LOOK}`} type={'text'} name={name} maxLength={maxLength}
            defaultValue={''} autoComplete={'off'} autoFocus={true} />
    </Form>
}