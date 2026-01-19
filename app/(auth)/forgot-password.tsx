// Forgot Password Screen
import { useRouter } from 'expo-router';
import { useFormik } from 'formik';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Yup from 'yup';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useColorScheme } from '../hooks/useColorScheme';
import { resetPassword } from '../services/authService';

const forgotPasswordSchema = Yup.object().shape({
  studentId: Yup.string().required('Student ID is required'),
});

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const formik = useFormik({
    initialValues: { studentId: '' },
    validationSchema: forgotPasswordSchema,
    onSubmit: async (values) => {
      try {
        setIsLoading(true);
        await resetPassword(values.studentId);
        setSuccess(true);
        Alert.alert('Success', 'Your password has been reset to your Student ID. Please login and change it.', [{ text: 'OK', onPress: () => router.push('/(auth)/login') }]);
      } catch (error: any) {
        Alert.alert('Error', error.message);
      } finally {
        setIsLoading(false);
      }
    },
  });

  return (
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: isDark ? '#000000' : '#FFFFFF' }]} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.emoji}>🔑</Text>
          <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#000000' }]}>Forgot Password?</Text>
          <Text style={[styles.subtitle, { color: isDark ? '#8E8E93' : '#6C6C70' }]}>Enter your Student ID and we'll reset your password to your Student ID.</Text>
        </View>
        <View style={styles.form}>
          <Input label="Student ID" placeholder="Enter your Student ID" value={formik.values.studentId} onChangeText={formik.handleChange('studentId')} onBlur={formik.handleBlur('studentId')} error={formik.touched.studentId && formik.errors.studentId ? formik.errors.studentId : undefined} autoCapitalize="none" />
          <Button title="Reset Password" onPress={formik.handleSubmit} loading={isLoading} disabled={!formik.isValid || isLoading || success} style={styles.resetButton} />
          <Button title="Back to Login" onPress={() => router.push('/(auth)/login')} variant="outline" style={styles.backButton} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 32 },
  emoji: { fontSize: 64, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  form: { marginBottom: 24 },
  resetButton: { marginTop: 16 },
  backButton: { marginTop: 12 },
});
