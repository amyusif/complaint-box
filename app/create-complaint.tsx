// Create Complaint Screen
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useFormik } from 'formik';
import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Yup from 'yup';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { Input } from './components/Input';
import { useColorScheme } from './hooks/useColorScheme';
import { uploadMultipleMedia } from './services/cloudinaryService';
import { useAppDispatch, useAppSelector } from './store';
import { createComplaint } from './store/slices/complaintsSlice';
import { ComplaintCategory, MediaFile } from './types';

const complaintSchema = Yup.object().shape({
  title: Yup.string().min(5, 'Title must be at least 5 characters').required('Title is required'),
  description: Yup.string().min(20, 'Description must be at least 20 characters').required('Description is required'),
  category: Yup.string().required('Category is required'),
});

const categories = [
  { value: ComplaintCategory.ACADEMIC, label: 'Academic', emoji: '📚' },
  { value: ComplaintCategory.HOUSING, label: 'Housing', emoji: '🏠' },
  { value: ComplaintCategory.CAFETERIA, label: 'Cafeteria', emoji: '🍽️' },
  { value: ComplaintCategory.WIFI, label: 'Wi-Fi', emoji: '📶' },
  { value: ComplaintCategory.TRANSPORTATION, label: 'Transportation', emoji: '🚌' },
  { value: ComplaintCategory.FACILITIES, label: 'Facilities', emoji: '🏢' },
  { value: ComplaintCategory.SAFETY, label: 'Safety', emoji: '🔒' },
  { value: ComplaintCategory.OTHER, label: 'Other', emoji: '📝' },
];

export default function CreateComplaintScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { isSubmitting } = useAppSelector((state) => state.complaints);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [selectedMedia, setSelectedMedia] = useState<{ uri: string; type: 'image' | 'video' }[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [location, setLocation] = useState<any>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const formik = useFormik({
    initialValues: { title: '', description: '', category: '' },
    validationSchema: complaintSchema,
    onSubmit: async (values) => {
      try {
        let mediaFiles: MediaFile[] = [];
        if (selectedMedia.length > 0) {
          mediaFiles = await uploadMultipleMedia(selectedMedia, undefined, (progress) => setUploadProgress(progress));
        }
        
        // Build complaint data, only including defined fields
        const complaintData: any = {
          title: values.title,
          description: values.description,
          category: values.category as ComplaintCategory,
          isAnonymous,
          userId: user!.id,
          studentId: user!.studentId || user!.id,
          media: mediaFiles,
          status: 'submitted' as any,
        };
        
        // Only add optional fields if they have values
        if (!isAnonymous) {
          complaintData.userName = user!.displayName;
          complaintData.userEmail = user!.email;
        }
        
        if (location) {
          complaintData.location = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            address: location.address || '',
          };
        }
        
        const result = await dispatch(createComplaint(complaintData));
        
        if (createComplaint.fulfilled.match(result)) {
          Alert.alert('Success', 'Your complaint has been submitted successfully', [{ text: 'OK', onPress: () => router.back() }]);
        }
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to submit complaint');
      }
    },
  });

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission Required', 'Please grant media library access'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.All, allowsMultipleSelection: true, quality: 0.8 });
    if (!result.canceled) {
      const newMedia = result.assets.map((asset) => ({ uri: asset.uri, type: (asset.type === 'video' ? 'video' : 'image') as 'image' | 'video' }));
      setSelectedMedia([...selectedMedia, ...newMedia]);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission Required', 'Please grant camera access'); return; }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled) setSelectedMedia([...selectedMedia, { uri: result.assets[0].uri, type: 'image' }]);
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permission Required', 'Please grant location access'); return; }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
      Alert.alert('Location Added', 'Your current location has been attached');
    } catch { Alert.alert('Error', 'Failed to get location'); }
  };

  const removeMedia = (index: number) => setSelectedMedia(selectedMedia.filter((_, i) => i !== index));

  return (
    <ScrollView style={[styles.container, { backgroundColor: '#000000' }]} contentContainerStyle={styles.content}>
      <Card style={styles.formCard}>
          <Text style={[styles.sectionTitle, { color: '#FFFFFF' }]}>Complaint Details</Text>
          <Input label="Title" placeholder="Brief title of your complaint" value={formik.values.title} onChangeText={formik.handleChange('title')} onBlur={formik.handleBlur('title')} error={formik.touched.title && formik.errors.title ? formik.errors.title : undefined} />
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { color: '#FFFFFF' }]}>Category</Text>
            <View style={styles.categoriesGrid}>
              {categories.map((cat) => (
                <TouchableOpacity key={cat.value} style={[styles.categoryButton, { backgroundColor: formik.values.category === cat.value ? '#007AFF' : '#1C1C1E', borderColor: formik.values.category === cat.value ? '#007AFF' : '#38383A' }]} onPress={() => formik.setFieldValue('category', cat.value)}>
                  <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                  <Text style={[styles.categoryLabel, { color: '#FFFFFF' }]}>{cat.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {formik.touched.category && formik.errors.category && <Text style={styles.error}>{formik.errors.category}</Text>}
          </View>
          <Input label="Description" placeholder="Provide detailed information about the issue" value={formik.values.description} onChangeText={formik.handleChange('description')} onBlur={formik.handleBlur('description')} error={formik.touched.description && formik.errors.description ? formik.errors.description : undefined} multiline numberOfLines={6} style={{ height: 120, textAlignVertical: 'top' }} />
          <TouchableOpacity style={styles.anonymousToggle} onPress={() => setIsAnonymous(!isAnonymous)}>
            <View style={[styles.checkbox, { backgroundColor: isAnonymous ? '#007AFF' : 'transparent', borderColor: isAnonymous ? '#007AFF' : '#8E8E93' }]}>{isAnonymous && <Text style={styles.checkmark}>✓</Text>}</View>
            <Text style={[styles.anonymousLabel, { color: '#FFFFFF' }]}>Submit anonymously</Text>
          </TouchableOpacity>
        </Card>
        <Card style={styles.mediaCard}>
          <Text style={[styles.sectionTitle, { color: '#FFFFFF' }]}>Attachments (Optional)</Text>
          <View style={styles.mediaButtons}>
            <Button title="📷 Camera" onPress={takePhoto} size="small" variant="secondary" />
            <Button title="🖼️ Gallery" onPress={pickImage} size="small" variant="secondary" />
            <Button title="📍 Location" onPress={getCurrentLocation} size="small" variant="secondary" />
          </View>
          {selectedMedia.length > 0 && (
            <View style={styles.mediaPreview}>
              {selectedMedia.map((media, index) => (
                <View key={index} style={styles.mediaItem}>
                  <Image source={{ uri: media.uri }} style={styles.mediaThumbnail} />
                  <TouchableOpacity style={styles.removeButton} onPress={() => removeMedia(index)}><Text style={styles.removeButtonText}>✕</Text></TouchableOpacity>
                </View>
              ))}
            </View>
          )}
          {location && <View style={styles.locationBadge}><Text style={styles.locationText}>📍 Location attached</Text></View>}
        </Card>
        {uploadProgress > 0 && uploadProgress < 100 && (
          <Card>
            <Text style={[styles.uploadText, { color: '#FFFFFF' }]}>Uploading media: {uploadProgress}%</Text>
            <View style={styles.progressBar}><View style={[styles.progressFill, { width: `${uploadProgress}%` }]} /></View>
          </Card>
        )}
        <Button title="Add Complaint" onPress={formik.handleSubmit} loading={isSubmitting} disabled={!formik.isValid || isSubmitting} style={styles.submitButton} />
      </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  formCard: { marginBottom: 16 },
  mediaCard: { marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  fieldContainer: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  categoryButton: { 
    width: '46%', 
    margin: '2%', 
    paddingVertical: 12, 
    paddingHorizontal: 8, 
    borderRadius: 10, 
    borderWidth: 1, 
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  categoryEmoji: { fontSize: 20, marginRight: 8 },
  categoryLabel: { fontSize: 13, fontWeight: '500', flexShrink: 1 },
  anonymousToggle: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  checkbox: { width: 24, height: 24, borderRadius: 4, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  checkmark: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  anonymousLabel: { fontSize: 14 },
  mediaButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  mediaPreview: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
  mediaItem: { position: 'relative', marginRight: 8, marginBottom: 8 },
  mediaThumbnail: { width: 70, height: 70, borderRadius: 8 },
  removeButton: { position: 'absolute', top: -6, right: -6, backgroundColor: '#FF3B30', width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  removeButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
  locationBadge: { backgroundColor: '#34C759', padding: 8, borderRadius: 6, marginTop: 12, alignSelf: 'flex-start' },
  locationText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  uploadText: { fontSize: 14, marginBottom: 8 },
  progressBar: { height: 4, backgroundColor: '#E5E5EA', borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#007AFF' },
  submitButton: { marginBottom: 32 },
  error: { color: '#FF3B30', fontSize: 12, marginTop: 4 },
});
