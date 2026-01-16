import React, { useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text, Image, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { Image as ImageIcon, X } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, RADIUS } from '../../constants/theme';
import GradientButton from '../../components/GradientButton';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errors';

export default function PostCreateScreen({ navigation }: any) {
  const { t } = useTranslation();
  const toast = useToast();
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        toast.show(t('common.permissionDenied'), { type: 'error' });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const base64 = `data:image/jpeg;base64,${asset.base64}`;
        setImages([...images, base64]);
      }
    } catch (error) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
    }
  };

  const handlePost = async () => {
    if (!content && images.length === 0) {
      toast.show(t('feed.noContent'), { type: 'error' });
      return;
    }

    if (!user) {
      toast.show(t('common.errorDesc'), { type: 'error' });
      return;
    }

    setUploading(true);
    try {
      const { error } = await supabase.from('posts').insert({
        user_id: user.id,
        content,
        images: images,
      });

      if (error) throw error;

      toast.show(t('feed.postCreated'), { type: 'success' });
      navigation.goBack();
    } catch (error: any) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TextInput
        style={styles.input}
        placeholder={t('feed.shareThoughts')}
        placeholderTextColor={COLORS.textSecondary}
        multiline
        value={content}
        onChangeText={setContent}
      />

      <View style={styles.imageContainer}>
        {images.map((uri, index) => (
          <View key={index} style={styles.imageWrapper}>
            <Image source={{ uri }} style={styles.previewImage} />
            <TouchableOpacity style={styles.removeButton} onPress={() => removeImage(index)}>
              <X size={16} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        ))}
        {images.length < 9 && (
          <TouchableOpacity style={styles.addButton} onPress={pickImage}>
            <ImageIcon size={24} color={COLORS.textSecondary} />
            <Text style={styles.addText}>{t('feed.addImage')}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <GradientButton
          title={t('feed.post')}
          onPress={handlePost}
          loading={uploading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: SPACING.l,
    backgroundColor: COLORS.card,
  },
  input: {
    fontSize: FONTS.body.fontSize,
    minHeight: 150,
    textAlignVertical: 'top',
    marginBottom: SPACING.l,
    color: COLORS.text,
  },
  imageContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: SPACING.l,
  },
  imageWrapper: {
    position: 'relative',
    marginRight: SPACING.s,
    marginBottom: SPACING.s,
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: RADIUS.s,
  },
  removeButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: RADIUS.m,
    padding: 4,
  },
  addButton: {
    width: 100,
    height: 100,
    borderRadius: RADIUS.s,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.s,
  },
  addText: {
    fontSize: FONTS.caption.fontSize,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  buttonContainer: {
    marginTop: SPACING.l,
  },
});
