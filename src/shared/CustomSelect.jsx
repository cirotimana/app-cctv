import useDarkMode from '../hooks/useDarkMode';
import Select from 'react-select';
import PropTypes from 'prop-types';

const CustomSelect = ({ options, value, onChange, isInvalid, isSearchable }) => {
  
  const { darkMode } = useDarkMode();

  const customStyles = {
    control: (provided) => ({
      ...provided,
      backgroundColor: darkMode === true ? "#323949" : "#fff",
      borderColor: darkMode === true ? "#6c757d" : "#ced4da",
      color: darkMode === true ? "#fff" : "#495057",
      minHeight: "32px",
      height: "32px",
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: darkMode === true ? "#323949" : "#fff",
      color: darkMode === true ? "#fff" : "#495057",
    }),
    singleValue: (provided) => ({
      ...provided,
      color: darkMode === true ? "#fff" : "#495057",
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected ? (darkMode === true ? "#495057" : "#e9ecef") : (darkMode === true ? "#323949" : "#fff"),
      color: darkMode === true ? "#fff" : "#495057",
      "&:hover": {
        backgroundColor: darkMode === true ? "#495057" : "#e9ecef",
      },
    }),
    input: (provided) => ({
      ...provided,
      color: darkMode === true ? "#fff" : "#495057",
    }),
    placeholder: (provided) => ({
      ...provided,
      color: darkMode === true ? "#6c757d" : "#495057",
    }),
    indicatorSeparator: () => ({
      display: 'none',
    }),
  };

  return (
    <Select
      options={options}
      value={value}
      onChange={onChange}
      styles={customStyles}
      isInvalid={isInvalid}
      isSearchable={isSearchable}
    />
  );
};

CustomSelect.propTypes = {
  options: PropTypes.array.isRequired,
  value: PropTypes.object,
  onChange: PropTypes.func.isRequired,
  isInvalid: PropTypes.bool,
  isSearchable: PropTypes.bool,
};

export default CustomSelect;