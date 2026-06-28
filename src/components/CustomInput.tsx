import React from 'react';
import { StyleSheet, Text, TextInput, View, ViewStyle, useColorScheme } from 'react-native';
import { Control, Controller, FieldValues, Path } from 'react-hook-form';

interface CustomInputProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  placeholder: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  rules?: object;
  style?: ViewStyle;
}

export function CustomInput<TFieldValues extends FieldValues>({
  control,
  name,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  rules = {},
  style,
}: CustomInputProps<TFieldValues>) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <View style={[styles.container, style]}>
          <TextInput
            style={[
              styles.input,
              isDark ? styles.inputDark : styles.inputLight,
              error && styles.inputError,
            ]}
            placeholder={placeholder}
            placeholderTextColor={isDark ? '#7E848F' : '#9E9E9E'}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value ? String(value) : ''}
          />
          {error && <Text style={styles.errorText}>{error.message || 'Required field'}</Text>}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 16,
  },
  input: {
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  inputLight: {
    backgroundColor: '#F5F6F8',
    borderColor: '#E8EBF0',
    color: '#1C1C1E',
  },
  inputDark: {
    backgroundColor: '#1E2024',
    borderColor: '#2D3035',
    color: '#FFFFFF',
  },
  inputError: {
    borderColor: '#FF5A5F',
  },
  errorText: {
    color: '#FF5A5F',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 8,
    fontWeight: '500',
  },
});

export default CustomInput;
