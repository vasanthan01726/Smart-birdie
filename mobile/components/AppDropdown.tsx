import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Dropdown } from "react-native-element-dropdown";

type DropdownItem = { label: string; value: string | number };

type Props = {
  readonly data: DropdownItem[];
  readonly value: string | number | null;
  readonly placeholder?: string;
  readonly onChange: (value: string | number) => void;
  readonly disabled?: boolean;
};

export default function AppDropdown({
  data,
  value,
  placeholder = "Select",
  onChange,
  disabled = false,
}: Props) {
  const [isFocus, setIsFocus] = useState(false);

  const selectedValue = useMemo(() => value, [value]);

  return (
    <View style={styles.wrapper}>
      <Dropdown
        style={[
          styles.dropdown,
          isFocus && styles.dropdownFocus,
          disabled && styles.dropdownDisabled,
        ]}
        containerStyle={styles.dropdownListContainer}
        itemContainerStyle={styles.itemContainer}
        itemTextStyle={styles.itemText}
        activeColor={"#E6F4FE"}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        iconStyle={styles.iconStyle}
        inputSearchStyle={styles.inputSearchStyle}
        data={data}
        maxHeight={320}
        labelField="label"
        valueField="value"
        placeholder={placeholder}
        searchPlaceholder="Search..."
        value={selectedValue}
        disable={disabled}
        onFocus={() => setIsFocus(true)}
        onBlur={() => setIsFocus(false)}
        onChange={(item) => {
          setIsFocus(false);
          onChange(item.value);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "90%",
    marginBottom: 10,
  },
  dropdown: {
    height: 55,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#123B5D",
    backgroundColor: "#CFFBFF",
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  dropdownFocus: {
    borderColor: "#009999",
  },
  dropdownDisabled: {
    opacity: 0.6,
  },
  placeholderStyle: {
    fontSize: 16,
    color: "#0B3C5D",
  },
  selectedTextStyle: {
    fontSize: 16,
    color: "#0B3C5D",
    fontWeight: "600",
  },
  iconStyle: {
    width: 24,
    height: 24,
  },
  inputSearchStyle: {
    height: 44,
    fontSize: 16,
    borderRadius: 10,
  },
  dropdownListContainer: {
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#123B5D",
  },
  itemContainer: {
    paddingVertical: 12,
  },
  itemText: {
    fontSize: 16,
    color: "#0B3C5D",
  },
});
