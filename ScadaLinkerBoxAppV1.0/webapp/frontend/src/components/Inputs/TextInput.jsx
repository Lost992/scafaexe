import { useRef, useState } from "react"

export default function TextInput({ marginBottom = "20px", ...props }) {
    const [isFocused, setIsFocused] = useState(false)
    const inputRef = useRef()

    const handleFocus = () => {
        setIsFocused(true)
    }

    const handleBlur = () => {
        setIsFocused(false)
    }

    const inputClassName = isFocused || inputRef.current?.value || props.value ? "active1" : ""
    const { title, error, ...inputProps } = props
    
    return (
        <div className={`form-group level-up form-group-md ${inputClassName}`} style={{ marginBottom: marginBottom }}>
            <input
                {...inputProps}
                ref={inputRef}
                id={props.id}
                value={props.value !== null && props.value !== undefined ? props.value : ""}
                className={`form-control ${props.error && "is-invalid"}`}
                onFocus={handleFocus}
                onBlur={handleBlur}
                placeholder=" "
            />
            <label htmlFor={props.id}>{props.title}</label>
            {props.error && <div className="invalid-feedback">{props.error}</div>}
        </div>
    )
}

