// Register Screen
import { useRouter } from 'expo-router';
import { useFormik } from 'formik';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import * as Yup from 'yup';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useColorScheme } from '../hooks/useColorScheme';
import { useAppDispatch, useAppSelector } from '../store';
import { clearError, register } from '../store/slices/authSlice';

const registerSchema = Yup.object().shape({
  displayName: Yup.string().min(2, 'Name must be at least 2 characters').required('Name is required'),
  studentId: Yup.string().required('Student ID is required'),
  email: Yup.string().email('Invalid email'),
  department: Yup.string().required('Department is required'),
  password: Yup.string().min(3, 'Password must be at least 3 characters').required('Password is required'),
  confirmPassword: Yup.string().oneOf([Yup.ref('password')], 'Passwords must match').required('Confirm password is required'),
});

export default function RegisterScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [showPassword, setShowPassword] = useState(false);

  const formik = useFormik({
    initialValues: { displayName: '', studentId: '', email: '', department: '', password: '', confirmPassword: '' },
    validationSchema: registerSchema,
    onSubmit: async (values) => {
      dispatch(clearError());
      await dispatch(register({ studentId: values.studentId, password: values.password, displayName: values.displayName, email: values.email || undefined, department: values.department }));
    },
  });

  return (
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: isDark ? '#000000' : '#FFFFFF' }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#000000' }]}>Create Account</Text>
          <Text style={[styles.subtitle, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>Sign up to get started</Text>
        </View>
        {error && <View style={styles.errorContainer}><Text style={styles.errorText}>{error}</Text></View>}
        <View style={styles.form}>
          <Input label="Full Name" placeholder="Enter your full name" value={formik.values.displayName} onChangeText={formik.handleChange('displayName')} onBlur={formik.handleBlur('displayName')} error={formik.touched.displayName && formik.errors.displayName ? formik.errors.displayName : undefined} autoCapitalize="words" />
          <Input label="Student ID" placeholder="Enter your student ID" value={formik.values.studentId} onChangeText={formik.handleChange('studentId')} onBlur={formik.handleBlur('studentId')} error={formik.touched.studentId && formik.errors.studentId ? formik.errors.studentId : undefined} autoCapitalize="none" />
          <Input label="Email (Optional)" placeholder="Enter your email" value={formik.values.email} onChangeText={formik.handleChange('email')} onBlur={formik.handleBlur('email')} error={formik.touched.email && formik.errors.email ? formik.errors.email : undefined} keyboardType="email-address" autoCapitalize="none" />
          <Input label="Department" placeholder="Enter your department" value={formik.values.department} onChangeText={formik.handleChange('department')} onBlur={formik.handleBlur('department')} error={formik.touched.department && formik.errors.department ? formik.errors.department : undefined} />
          <Input label="Password" placeholder="Create a password" value={formik.values.password} onChangeText={formik.handleChange('password')} onBlur={formik.handleBlur('password')} error={formik.touched.password && formik.errors.password ? formik.errors.password : undefined} secureTextEntry={!showPassword} autoCapitalize="none" rightIcon={<Text style={{ color: '#007AFF', fontSize: 14 }}>{showPassword ? 'Hide' : 'Show'}</Text>} onRightIconPress={() => setShowPassword(!showPassword)} />
          <Input label="Confirm Password" placeholder="Confirm your password" value={formik.values.confirmPassword} onChangeText={formik.handleChange('confirmPassword')} onBlur={formik.handleBlur('confirmPassword')} error={formik.touched.confirmPassword && formik.errors.confirmPassword ? formik.errors.confirmPassword : undefined} secureTextEntry={!showPassword} autoCapitalize="none" />
          <Button title="Sign Up" onPress={formik.handleSubmit} loading={isLoading} disabled={!formik.isValid || isLoading} style={styles.registerButton} />
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')}><Text style={styles.signInText}>Sign In</Text></TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 24, paddingTop: 60 },
  header: { marginBottom: 32 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16 },
  form: { marginBottom: 24 },
  registerButton: { marginTop: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 14 },
  signInText: { color: '#007AFF', fontSize: 14, fontWeight: '600' },
  errorContainer: { backgroundColor: '#FFEBEE', padding: 12, borderRadius: 8, marginBottom: 16 },
  errorText: { color: '#C62828', fontSize: 14, textAlign: 'center' },
});
