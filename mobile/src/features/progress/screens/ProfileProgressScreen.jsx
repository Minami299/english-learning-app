import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../../components/AppButton';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';
import { updateReminderSettings } from '../../../lib/notifications';
import { useAuthStore } from '../../../store/useAuthStore';
import { useUserProgressStore } from '../../../store/useUserProgressStore';
import { isValidTimeHHMM } from '../../../utils/dateUtils';
import { signOut } from '../../auth/services/authService';
import { DailyGoalStepper } from '../components/DailyGoalRing';
import ReminderPicker from '../components/ReminderPicker';

export default function ProfileProgressScreen() {
  const user = useAuthStore((state) => state.user);
  const {
    dailyGoal,
    reminderTime,
    reminderEnabled,
    updateDailyGoal,
    setFromProfile,
  } = useUserProgressStore();

  const [goalDraft, setGoalDraft] = useState(dailyGoal);
  const [timeDraft, setTimeDraft] = useState(reminderTime);
  const [enabledDraft, setEnabledDraft] = useState(reminderEnabled);
  const [timeError, setTimeError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isErrorStatus, setIsErrorStatus] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setGoalDraft(dailyGoal);
    setTimeDraft(reminderTime);
    setEnabledDraft(reminderEnabled);
  }, [dailyGoal, reminderTime, reminderEnabled]);

  const handleSaveChanges = async () => {
    setTimeError('');
    setStatusMessage('');

    if (!isValidTimeHHMM(timeDraft)) {
      setTimeError(
        'Giờ nhắc chưa đúng định dạng 24 giờ. Nhập theo dạng HH:MM, ví dụ 20:30.'
      );
      return;
    }

    setSaving(true);
    try {
      if (user?.id) {
        await updateDailyGoal(user.id, goalDraft);
      }

      const response = await updateReminderSettings({
        reminderTime: timeDraft,
        reminderEnabled: enabledDraft,
      });

      setFromProfile({
        daily_goal: goalDraft,
        reminder_time: response?.data?.reminder_time ?? timeDraft,
        reminder_enabled: response?.data?.reminder_enabled ?? enabledDraft,
      });

      setIsErrorStatus(false);
      setStatusMessage('Đã lưu thay đổi cài đặt.');
    } catch (error) {
      setIsErrorStatus(true);
      setStatusMessage(
        'Chưa đồng bộ được giờ nhắc lên máy chủ. Kiểm tra lại kết nối Backend.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
    } catch (error) {
      setIsErrorStatus(true);
      setStatusMessage('Không đăng xuất được lúc này. Thử lại sau giây lát.');
      setLoggingOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Hồ sơ và cài đặt</Text>
          <Text style={styles.email}>{user?.email || 'Chưa xác định email'}</Text>
        </View>

        <DailyGoalStepper
          value={goalDraft}
          onChange={(val) => {
            setGoalDraft(val);
            setStatusMessage('');
          }}
        />

        <ReminderPicker
          time={timeDraft}
          enabled={enabledDraft}
          error={timeError}
          onChangeTime={(val) => {
            setTimeDraft(val);
            if (timeError) setTimeError('');
            setStatusMessage('');
          }}
          onChangeEnabled={(val) => {
            setEnabledDraft(val);
            setStatusMessage('');
          }}
        />

        {statusMessage ? (
          <View
            style={[
              styles.statusBanner,
              isErrorStatus ? styles.statusError : styles.statusSuccess,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                isErrorStatus ? styles.statusErrorText : styles.statusSuccessText,
              ]}
            >
              {statusMessage}
            </Text>
          </View>
        ) : null}

        <AppButton
          title="Lưu thay đổi"
          onPress={handleSaveChanges}
          loading={saving}
        />

        <AppButton
          title="Đăng xuất"
          variant="danger"
          onPress={handleLogout}
          loading={loggingOut}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.paper,
  },
  content: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    gap: SPACING.lg,
  },
  header: {
    paddingTop: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  title: {
    ...TYPE_SCALE.title,
    color: COLORS.graphite,
  },
  email: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.muted,
    marginTop: 4,
  },
  statusBanner: {
    borderRadius: RADII.input,
    borderWidth: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 11,
  },
  statusSuccess: {
    backgroundColor: COLORS.correctBg,
    borderColor: COLORS.correct,
  },
  statusError: {
    backgroundColor: COLORS.wrongBg,
    borderColor: COLORS.wrong,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  statusSuccessText: {
    color: COLORS.correctText,
  },
  statusErrorText: {
    color: COLORS.wrongText,
  },
});
