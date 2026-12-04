export function ActiveContainerAddOn({ container }) {
    const className = !!container ? '' : 'invisible'

    return <div className={`position-fixed bottom-0 p-1 bg-dark-subtle text-white w-100 ${className}`}>
        {container}
    </div>
}