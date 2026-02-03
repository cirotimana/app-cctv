import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import PropTypes from "prop-types";

const CustomDatePicker = ({
  selected,
  onChange,
  showTimeSelect,
  dateFormat,
  className,
  required,
}) => {
  return (
    <DatePicker
      selected={selected}
      showIcon={true}
      isClearable={true}
      onChange={onChange}
      showTimeSelect={showTimeSelect}
      dateFormat={dateFormat}
      className={className}
      required={required}
    />
  );
};

CustomDatePicker.propTypes = {
  selected: PropTypes.instanceOf(Date),
  onChange: PropTypes.func.isRequired,
  showTimeSelect: PropTypes.bool,
  dateFormat: PropTypes.string,
  className: PropTypes.string,
  required: PropTypes.bool,
};

CustomDatePicker.defaultProps = {
  showTimeSelect: false,
  dateFormat: "Pp",
  className: "form-control d-block", 
  required: false,
};

export default CustomDatePicker;
