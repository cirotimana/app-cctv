import useDarkMode from "../hooks/useDarkMode";
import Editor from "react-simple-wysiwyg";
import PropTypes from "prop-types";

const CustomEditor = ({ value, onChange, containerProps }) => {
  const { darkMode } = useDarkMode();

  const editorStyles = {
    backgroundColor: darkMode ? "#333333" : "#ffffff",
    color: darkMode ? "#ffffff" : "#000000",
    borderRadius: "5px"
  };

  return (
    <div {...containerProps} style={editorStyles}>
      <Editor value={value} onChange={onChange} />
    </div>
  );
};

CustomEditor.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  containerProps: PropTypes.object,
};

export default CustomEditor;
