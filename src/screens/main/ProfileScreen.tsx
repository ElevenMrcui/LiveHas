import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { useFocusEffect } from '@react-navigation/native';
import { Camera } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, RADIUS, SHADOWS } from '../../constants/theme';
import Card from '../../components/Card';
import GradientButton from '../../components/GradientButton';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errors';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const toast = useToast();
  const { signOut, user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const fetchProfile = async () => {
    try {
      if (!user) return;
      
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [user])
  );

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
        aspect: [1, 1],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        if (asset.base64) {
          uploadAvatar(asset.base64, asset.uri.split('.').pop() || 'jpg');
        }
      }
    } catch (error) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
    }
  };

  const uploadAvatar = async (base64Data: string, fileExt: string) => {
    try {
      setUploading(true);
      if (!user) {
        toast.show(t('common.needLogin'), { type: 'error' });
        return;
      }

      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, decode(base64Data), {
          contentType: `image/${fileExt}`,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('users')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      setProfile({ ...profile, avatar_url: publicUrl });
      toast.show(t('common.success'), { type: 'success' });
    } catch (error: any) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={pickImage} disabled={uploading}>
          <View style={styles.avatarContainer}>
            {uploading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : profile?.avatar_url ? (
              <Image source={{ uri: profile.avatar_url }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>
                {profile?.nickname?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
              </Text>
            )}
            <View style={styles.cameraIconContainer}>
              <Camera size={20} color={COLORS.white} />
            </View>
          </View>
        </TouchableOpacity>
        <Text style={styles.nickname}>{profile?.nickname || 'User'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </View>

      <Card style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile?.checkin_days || 0}</Text>
          <Text style={styles.statLabel}>{t('profile.checkins')}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{profile?.total_likes || 0}</Text>
          <Text style={styles.statLabel}>{t('profile.likes')}</Text>
        </View>
      </Card>

      <View style={styles.logoutContainer}>
        <GradientButton
          title={t('profile.signOut')}
          onPress={signOut}
          colors={[COLORS.error, '#D63031']}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    padding: SPACING.l,
  },
  header: {
    alignItems: 'center',
    marginTop: SPACING.xxl,
    marginBottom: SPACING.xl,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.m,
    ...SHADOWS.medium,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  cameraIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.textSecondary,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  avatarText: {
    fontSize: 40,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  nickname: {
    fontSize: FONTS.h2.fontSize,
    fontWeight: FONTS.h2.fontWeight as any,
    color: COLORS.text,
  },
  email: {
    fontSize: FONTS.body.fontSize,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  statsContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-evenly',
    padding: SPACING.l,
    marginBottom: SPACING.xxl,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONTS.h2.fontSize,
    fontWeight: FONTS.h2.fontWeight as any,
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONTS.caption.fontSize,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: COLORS.border,
  },
  logoutContainer: {
    width: '100%',
    marginTop: 'auto',
    marginBottom: SPACING.xl,
  },
});
