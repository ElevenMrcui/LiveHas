## 1. 架构设计

```mermaid
graph TD
  A[React Native App] --> B[Expo SDK]
  B --> C[Supabase Client]
  C --> D[Supabase Auth]
  C --> E[Supabase Database]
  C --> F[Supabase Storage]

  subgraph "移动端"
    A
    B
  end

  subgraph "后端服务"
    C
    D
    E
    F
  end
```

## 2. 技术描述

* **前端框架**: React Native\@0.72 + Expo\@49

* **初始化工具**: create-expo-app

* **后端服务**: Supabase (提供认证、数据库、存储服务)

* **状态管理**: React Context + useState

* **导航**: React Navigation\@6

* **UI组件**: React Native Elements + 自定义组件

* **图片处理**: expo-image-picker, expo-image-manipulator

* **本地存储**: AsyncStorage

## 3. 路由定义

| 路由名称             | 用途      |
| ---------------- | ------- |
| /                | 启动页     |
| /auth            | 注册/登录页面 |
| /checkin         | 打卡页面    |
| /feed            | 动态广场    |
| /tools           | 减压工具    |
| /profile         | 个人中心    |
| /post-create     | 发布动态    |
| /tool-breath     | 呼吸训练    |
| /tool-meditation | 冥想空间    |
| /tool-music      | 舒缓音乐    |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
  USERS ||--o{ POSTS : creates
  USERS ||--o{ CHECKINS : makes
  USERS ||--o{ COMMENTS : writes
  POSTS ||--o{ COMMENTS : has
  POSTS ||--o{ LIKES : receives

  USERS {
    uuid id PK
    string phone
    string email
    string nickname
    string avatar_url
    integer checkin_days
    integer total_likes
    timestamp created_at
  }

  POSTS {
    uuid id PK
    uuid user_id FK
    string content
    json images
    string mood_tag
    integer likes_count
    integer comments_count
    timestamp created_at
  }

  CHECKINS {
    uuid id PK
    uuid user_id FK
    string status
    string mood_tag
    boolean shared
    timestamp created_at
  }

  COMMENTS {
    uuid id PK
    uuid post_id FK
    uuid user_id FK
    string content
    timestamp created_at
  }

  LIKES {
    uuid id PK
    uuid post_id FK
    uuid user_id FK
    timestamp created_at
  }
```

### 4.2 数据定义语言

用户表 (users)

```sql
-- 创建表
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(20) UNIQUE,
  email VARCHAR(255) UNIQUE,
  nickname VARCHAR(50) NOT NULL,
  avatar_url TEXT,
  checkin_days INTEGER DEFAULT 0,
  total_likes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_email ON users(email);
```

动态表 (posts)

```sql
-- 创建表
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT,
  images JSONB DEFAULT '[]',
  mood_tag VARCHAR(20),
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);
```

打卡记录表 (checkins)

```sql
-- 创建表
CREATE TABLE checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL CHECK (status IN ('great', 'good', 'tired', 'exhausted')),
  mood_tag VARCHAR(50),
  shared BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_checkins_user_id ON checkins(user_id);
CREATE INDEX idx_checkins_created_at ON checkins(created_at DESC);
```

评论表 (comments)

```sql
-- 创建表
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_comments_post_id ON comments(post_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
```

点赞表 (likes)

```sql
-- 创建表
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- 创建索引
CREATE INDEX idx_likes_post_id ON likes(post_id);
CREATE INDEX idx_likes_user_id ON likes(user_id);
```

### 4.3 访问权限设置

```sql
-- 基本读取权限授予匿名用户
GRANT SELECT ON users TO anon;
GRANT SELECT ON posts TO anon;
GRANT SELECT ON checkins TO anon;
GRANT SELECT ON comments TO anon;

-- 完整权限授予认证用户
GRANT ALL PRIVILEGES ON users TO authenticated;
GRANT ALL PRIVILEGES ON posts TO authenticated;
GRANT ALL PRIVILEGES ON checkins TO authenticated;
GRANT ALL PRIVILEGES ON comments TO authenticated;
GRANT ALL PRIVILEGES ON likes TO authenticated;
```

### 4.4 RLS策略示例

```sql
-- 用户只能查看和更新自己的用户信息
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);

-- 动态对所有用户可见，但只能删除自己的
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Posts are viewable by everyone" ON posts FOR SELECT USING (true);
CREATE POLICY "Users can insert own posts" ON posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own posts" ON posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own posts" ON posts FOR DELETE USING (auth.uid() = user_id);
```

