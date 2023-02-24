import PropTypes from "prop-types"

const Loading = ({className, width}) =>
    <svg className={`loader-circular ${className}`} width={width} height={width} viewBox="25 25 50 50">
        <circle className="loader-path" cx="50" cy="50" r="20" fill="none" strokeWidth="4" strokeMiterlimit="10"/>
    </svg>

Loading.propTypes =
    {
        className: PropTypes.string,
        width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    }

export default Loading
