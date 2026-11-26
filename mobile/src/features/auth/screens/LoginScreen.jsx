import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../../components/AppButton';
import { COLORS, RADII, SPACING, TYPE_SCALE } from '../../../constants/colors';
import { signInWithEmail, signUpWithEmail } from '../services/authService';

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function mapSupabaseAuthError(rawMessage, isRegister) {
  const msg = String(rawMessage || '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu chưa đúng. Kiểm tra lại thông tin vừa nhập.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Email chưa được xác nhận. Mở hộp thư và bấm liên kết xác nhận trước khi đăng nhập.';
  }
  if (msg.includes('already registered') || msg.includes('already been registered')) {
    return 'Email này đã có tài khoản. Chuyển sang chế độ đăng nhập để tiếp tục.';
  }
  if (msg.includes('password should be at least')) {
    return 'Mật khẩu cần ít nhất 6 ký tự. Nhập thêm ký tự để tiếp tục.';
  }
  if (msg.includes('rate limit')) {
    return 'Gửi yêu cầu quá nhanh. Đợi khoảng một phút rồi thử lại.';
  }
  return isRegister
    ? 'Không tạo được tài khoản lúc này. Kiểm tra kết nối mạng và thử lại.'
    : 'Không đăng nhập được lúc này. Kiểm tra kết nối mạng và thử lại.';
}

export default function LoginScreen({ initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [focusedField, setFocusedField] = useState(null);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formNotice, setFormNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const isRegister = mode === 'register';

  const clearErrors = () => {
    setEmailError('');
    setPasswordError('');
    setFormNotice('');
  };

  const handleToggleMode = () => {
    clearErrors();
    setMode((prev) => (prev === 'login' ? 'register' : 'login'));
  };

  const handleSubmit = async () => {
    clearErrors();
    let hasError = false;

    if (!validateEmail(email)) {
      setEmailError('Email chưa đúng định dạng. Kiểm tra lại dấu @ và tên miền.');
      hasError = true;
    }

    if (!password || password.length < 6) {
      setPasswordError('Mật khẩu cần ít nhất 6 ký tự. Nhập thêm ký tự để tiếp tục.');
      hasError = true;
    }

    if (hasError) return;

    setLoading(true);
    try {
      if (isRegister) {
        const data = await signUpWithEmail(email, password);
        if (!data?.session) {
          setMode('login');
          setFormNotice(
            'Tài khoản đã được tạo. Mở hộp thư email để xác nhận rồi đăng nhập.'
          );
        }
      } else {
        await signInWithEmail(email, password);
      }
    } catch (error) {
      setPasswordError(mapSupabaseAuthError(error?.message, isRegister));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View>
            <View style={styles.brandMark}>
              <Text style={styles.brandMarkText}>HT</Text>
            </View>

            <Text style={styles.title}>
              {isRegister ? 'Tạo tài khoản mới' : 'Đăng nhập Hộp Thẻ'}
            </Text>
            <Text style={styles.subtitle}>
              {isRegister
                ? 'Lưu tiến độ 5 hộp Leitner và đồng bộ lịch ôn trên điện thoại.'
                : 'Tiếp tục phiên ôn từ vựng hôm nay của bạn.'}
            </Text>

            {formNotice ? (
              <View style={styles.noticeBox}>
                <Text style={styles.noticeText}>{formNotice}</Text>
              </View>
            ) : null}

            <View style={styles.form}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={[
                    styles.input,
                    focusedField === 'email' && styles.inputFocused,
                    Boolean(emailError) && styles.inputError,
                  ]}
                  placeholder="ban@congty.vn"
                  placeholderTextColor={COLORS.muted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  value={email}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  onChangeText={(val) => {
                    setEmail(val);
                    if (emailError) setEmailError('');
                  }}
                />
                {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Mật khẩu</Text>
                <TextInput
                  style={[
                    styles.input,
                    focusedField === 'password' && styles.inputFocused,
                    Boolean(passwordError) && styles.inputError,
                  ]}
                  placeholder="Tối thiểu 6 ký tự"
                  placeholderTextColor={COLORS.muted}
                  secureTextEntry
                  value={password}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  onChangeText={(val) => {
                    setPassword(val);
                    if (passwordError) setPasswordError('');
                  }}
                />
                {passwordError ? (
                  <Text style={styles.errorText}>{passwordError}</Text>
                ) : null}
              </View>
            </View>

            <AppButton
              title={isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}
              onPress={handleSubmit}
              loading={loading}
              style={styles.submitBtn}
            />
          </View>

          <View style={styles.switchWrap}>
            <Pressable
              accessibilityRole="button"
              onPress={handleToggleMode}
              style={styles.switchBtn}
            >
              <Text style={styles.switchText}>
                {isRegister
                  ? 'Đã có tài khoản? Đăng nhập'
                  : 'Chưa có tài khoản? Đăng ký'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.paper,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxl,
    paddingBottom: SPACING.xl,
  },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  brandMarkText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  title: {
    ...TYPE_SCALE.title,
    color: COLORS.graphite,
  },
  subtitle: {
    ...TYPE_SCALE.body,
    fontSize: 15,
    color: COLORS.muted,
    marginTop: SPACING.sm,
    maxWidth: 320,
  },
  noticeBox: {
    marginTop: SPACING.lg,
    padding: SPACING.md,
    borderRadius: RADII.input,
    backgroundColor: COLORS.correctBg,
    borderWidth: 1,
    borderColor: COLORS.correct,
  },
  noticeText: {
    ...TYPE_SCALE.captionMedium,
    color: COLORS.correctText,
  },
  form: {
    marginTop: SPACING.xxl,
    gap: SPACING.lg,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    ...TYPE_SCALE.captionMedium,
    color: COLORS.graphite,
  },
  input: {
    height: 48,
    paddingHorizontal: 14,
    borderRadius: RADII.input,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontSize: 16,
    color: COLORS.graphite,
  },
  inputFocused: {
    borderWidth: 2,
    borderColor: COLORS.ink,
  },
  inputError: {
    borderWidth: 2,
    borderColor: COLORS.wrong,
  },
  errorText: {
    ...TYPE_SCALE.caption,
    color: COLORS.wrong,
    marginTop: 2,
  },
  submitBtn: {
    marginTop: SPACING.xl,
  },
  switchWrap: {
    paddingTop: SPACING.xl,
    alignItems: 'center',
  },
  switchBtn: {
    minHeight: 44,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
  },
  switchText: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.ink,
  },
});
