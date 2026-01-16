import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { supabase } from '../../lib/supabase';
import PostCard from '../../components/PostCard';
import { Send } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, RADIUS } from '../../constants/theme';
import { useTranslation } from 'react-i18next';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/errors';

export default function PostDetailScreen({ route, navigation }: any) {
  const { postId } = route.params;
  const { t } = useTranslation();
  const toast = useToast();
  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    fetchPostDetails();
    getCurrentUser();
  }, [postId]);

  const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUser(user);
  };

  const fetchPostDetails = async () => {
    try {
      setLoading(true);
      const { data: postData, error: postError } = await supabase
        .from('posts')
        .select(`
          *,
          users (nickname, avatar_url),
          likes (user_id)
        `)
        .eq('id', postId)
        .single();

      if (postError) throw postError;

      const { data: commentsData, error: commentsError } = await supabase
        .from('comments')
        .select(`
          *,
          users (nickname, avatar_url)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (commentsError) throw commentsError;

      const { data: { user } } = await supabase.auth.getUser();
      const processedPost = {
        ...postData,
        is_liked: postData.likes?.some((l: any) => l.user_id === user?.id),
      };

      setPost(processedPost);
      setComments(commentsData || []);
    } catch (error) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!currentUser || !post) {
      toast.show(t('common.needLogin'), { type: 'error' });
      return;
    }

    const isLiked = post.is_liked;
    const newLikesCount = isLiked ? post.likes_count - 1 : post.likes_count + 1;

    setPost((prev: any) => ({
      ...prev,
      is_liked: !isLiked,
      likes_count: newLikesCount,
    }));

    try {
      if (isLiked) {
        await supabase
          .from('likes')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', currentUser.id);
      } else {
        await supabase
          .from('likes')
          .insert({ post_id: post.id, user_id: currentUser.id });
      }
    } catch (error) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
      setPost((prev: any) => ({
        ...prev,
        is_liked: isLiked,
        likes_count: post.likes_count,
      }));
    }
  };

  const handleSendComment = async () => {
    if (!newComment.trim()) return;
    if (!currentUser) {
      toast.show(t('common.needLogin'), { type: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('comments')
        .insert({
          post_id: postId,
          user_id: currentUser.id,
          content: newComment.trim(),
        });

      if (error) throw error;

      setNewComment('');
      fetchPostDetails();
    } catch (error) {
      toast.show(getErrorMessage(error, t), { type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <FlatList
        data={comments}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          post ? (
            <View style={styles.postContainer}>
              <PostCard
                post={post}
                onLike={handleLike}
                onComment={() => {}}
                onPress={() => {}}
              />
              <Text style={styles.commentsHeader}>{t('feed.comments')}</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <View style={styles.commentItem}>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {item.users?.nickname?.charAt(0).toUpperCase() || 'U'}
              </Text>
            </View>
            <View style={styles.commentContent}>
              <View style={styles.commentHeader}>
                <Text style={styles.commentUser}>{item.users?.nickname || t('feed.unknownUser')}</Text>
                <Text style={styles.commentTime}>
                  {new Date(item.created_at).toLocaleDateString()}
                </Text>
              </View>
              <Text style={styles.commentText}>{item.content}</Text>
            </View>
          </View>
        )}
        contentContainerStyle={styles.listContent}
      />

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder={t('feed.writeComment')}
          placeholderTextColor={COLORS.textSecondary}
          value={newComment}
          onChangeText={setNewComment}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendButton, !newComment.trim() && styles.sendButtonDisabled]}
          onPress={handleSendComment}
          disabled={!newComment.trim() || submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Send size={20} color={COLORS.white} />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 80,
  },
  postContainer: {
    padding: SPACING.m,
  },
  commentsHeader: {
    fontSize: FONTS.h3.fontSize,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SPACING.m,
    marginBottom: SPACING.s,
  },
  commentItem: {
    flexDirection: 'row',
    padding: SPACING.m,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.s,
  },
  avatarText: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  commentUser: {
    fontWeight: 'bold',
    color: COLORS.text,
    fontSize: FONTS.body.fontSize,
  },
  commentTime: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption.fontSize,
  },
  commentText: {
    color: COLORS.text,
    fontSize: FONTS.body.fontSize,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.m,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.m,
    paddingHorizontal: SPACING.m,
    paddingVertical: SPACING.s,
    maxHeight: 100,
    color: COLORS.text,
    marginRight: SPACING.s,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.disabled,
  },
});
