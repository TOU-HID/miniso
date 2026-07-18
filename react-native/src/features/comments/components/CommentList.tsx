import React, { ReactElement } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Comment } from '../types';
import { formatRelativeTime } from '../../../shared/utils/formatTime';
import { LoadingView, EmptyView } from '../../../shared/components/StateViews';
import { colors, spacing, typography } from '../../../shared/theme/theme';

interface CommentListProps {
  comments: Comment[];
  onEndReached: () => void;
  isFetchingNextPage: boolean;
  ListHeaderComponent?: ReactElement;
}

export function CommentList({ comments, onEndReached, isFetchingNextPage, ListHeaderComponent }: CommentListProps) {
  return (
    <FlatList
      data={comments}
      keyExtractor={(comment) => comment.id}
      contentContainerStyle={styles.listContent}
      ListHeaderComponent={ListHeaderComponent}
      renderItem={({ item }) => (
        <View style={styles.commentRow}>
          <View style={styles.metaRow}>
            <Text style={styles.username}>@{item.author.username}</Text>
            <Text style={styles.timestamp}>{formatRelativeTime(item.createdAt)}</Text>
          </View>
          <Text style={styles.content}>{item.content}</Text>
        </View>
      )}
      onEndReachedThreshold={0.4}
      onEndReached={onEndReached}
      ListEmptyComponent={<EmptyView title="No comments yet" message="Be the first to say something." />}
      ListFooterComponent={isFetchingNextPage ? <LoadingView /> : null}
    />
  );
}

const styles = StyleSheet.create({
  listContent: { paddingBottom: spacing.xxl, flexGrow: 1 },
  commentRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.divider,
  },
  metaRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  username: { fontWeight: '700', fontSize: 13, color: colors.textPrimary },
  timestamp: { fontSize: 11, color: colors.textMuted },
  content: { ...typography.body, fontSize: 14, color: colors.textSecondary, marginTop: spacing.xs, lineHeight: 19 },
});
