import React, { memo } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { ThumbsUp, MessageCircle } from 'lucide-react-native';
import { COLORS, SPACING, FONTS, RADIUS } from '../constants/theme';
import Card from './Card';
import { useTranslation } from 'react-i18next';

type Post = {
  id: string;
  content: string;
  images: string[];
  likes_count: number;
  comments_count: number;
  created_at: string;
  users: {
    nickname: string;
    avatar_url: string | null;
  };
  is_liked?: boolean;
};

type PostCardProps = {
  post: Post;
  onLike: () => void;
  onComment: () => void;
  onPress: () => void;
};

const PostCard = ({ post, onLike, onComment, onPress }: PostCardProps) => {
  const { t } = useTranslation();
  const images = post.images || [];

  return (
    <Card style={styles.card}>
      <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
        <View style={styles.header}>
          <View style={styles.avatarPlaceholder}>
            {post.users?.avatar_url ? (
              <Image source={{ uri: post.users.avatar_url }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{post.users?.nickname?.charAt(0).toUpperCase() || 'U'}</Text>
            )}
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.username}>{post.users?.nickname || t('feed.unknownUser')}</Text>
            <Text style={styles.time}>{new Date(post.created_at).toLocaleDateString()}</Text>
          </View>
        </View>

        {post.content ? (
          <Text style={styles.content} numberOfLines={3} ellipsizeMode="tail">
            {post.content}
          </Text>
        ) : null}

        {images.length > 0 && (
          <View style={styles.imageContainer}>
            {images.slice(0, 3).map((img, index) => (
               <Image 
                 key={index} 
                 source={{ uri: img }} 
                 style={[
                   styles.image, 
                   images.length === 1 ? styles.singleImage : styles.multiImage,
                   index === 2 && images.length > 3 ? { opacity: 0.5 } : {} 
                 ]} 
                 resizeMode="cover" 
               />
            ))}
          </View>
        )}
      </TouchableOpacity>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.actionButton} onPress={onLike}>
          <ThumbsUp 
            size={20} 
            color={post.is_liked ? COLORS.primary : COLORS.textSecondary} 
            fill={post.is_liked ? COLORS.primary : 'transparent'}
          />
          <Text style={[
            styles.actionText,
            post.is_liked && { color: COLORS.primary }
          ]}>{post.likes_count || 0}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton} onPress={onComment}>
          <MessageCircle size={20} color={COLORS.textSecondary} />
          <Text style={styles.actionText}>{post.comments_count || 0}</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
};

export default memo(PostCard);

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.m,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.s,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.secondary, 
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.s,
    overflow: 'hidden',
  },
  avatarImage: {
    width: 40,
    height: 40,
  },
  avatarText: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: FONTS.h3.fontSize,
  },
  userInfo: {
    justifyContent: 'center',
  },
  username: {
    fontWeight: 'bold',
    fontSize: FONTS.body.fontSize,
    color: COLORS.text,
  },
  time: {
    color: COLORS.textSecondary,
    fontSize: FONTS.caption.fontSize,
  },
  content: {
    fontSize: FONTS.body.fontSize,
    color: COLORS.text,
    marginBottom: SPACING.s,
    lineHeight: 22,
  },
  imageContainer: {
    flexDirection: 'row',
    marginBottom: SPACING.s,
    justifyContent: 'space-between',
  },
  image: {
    borderRadius: RADIUS.s, 
  },
  singleImage: {
    width: '100%',
    height: 200,
  },
  multiImage: {
    width: '32%',
    height: 100,
  },
  footer: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.s,
    justifyContent: 'flex-end',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.l,
  },
  actionText: {
    marginLeft: SPACING.xs,
    color: COLORS.textSecondary,
    fontSize: FONTS.caption.fontSize,
  },
});
