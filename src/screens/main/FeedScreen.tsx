import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl, Text } from 'react-native';
import { supabase } from '../../lib/supabase';
import PostCard from '../../components/PostCard';
import { Plus } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SPACING, SHADOWS } from '../../constants/theme';
import { useToast } from '../../context/ToastContext';
import { useTranslation } from 'react-i18next';
import { getErrorMessage } from '../../utils/errors';

export default function FeedScreen({ navigation }: any) {
  const { t } = useTranslation();
  const toast = useToast();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPosts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          users (
            nickname,
            avatar_url
          ),
          likes (user_id)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const processedPosts = data?.map((post: any) => ({
        ...post,
        is_liked: post.likes?.some((l: any) => l.user_id === user?.id),
      }));

      setPosts(processedPosts || []);
    } catch (error) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchPosts();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchPosts();
  };

  const handleLike = async (postId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.show(t('common.needLogin'), { type: 'error' });
      return;
    }

    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) return;

    const post = posts[postIndex];
    const isLiked = post.is_liked;
    const newLikesCount = isLiked ? post.likes_count - 1 : post.likes_count + 1;

    const updatedPosts = [...posts];
    updatedPosts[postIndex] = {
      ...post,
      is_liked: !isLiked,
      likes_count: newLikesCount
    };
    setPosts(updatedPosts);

    try {
      if (isLiked) {
        await supabase
          .from('likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);
      } else {
        await supabase
          .from('likes')
          .insert({ post_id: postId, user_id: user.id });
      }
    } catch (error) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
      setPosts(posts); 
    }
  };

  const handleComment = (postId: string) => {
    navigation.navigate('PostDetail', { postId });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.subtitle}>{t('feed.subtitle')}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onLike={() => handleLike(item.id)}
            onComment={() => handleComment(item.id)}
            onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        ItemSeparatorComponent={() => <View style={{ height: SPACING.s }} />}
      />
      
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('PostCreate')}
        activeOpacity={0.8}
      >
        <Plus color={COLORS.white} size={24} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: SPACING.m },
  header: {
    marginBottom: SPACING.m,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: SPACING.l,
    bottom: SPACING.l,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
});
