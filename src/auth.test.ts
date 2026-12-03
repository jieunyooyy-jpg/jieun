import { describe, expect, it } from 'vitest';
import { authErrorText } from './auth';

describe('authErrorText', () => {
  it('자주 나오는 오류를 한국어로', () => {
    expect(authErrorText('Invalid login credentials')).toBe('이메일 또는 비밀번호가 맞지 않아요.');
    expect(authErrorText('User already registered')).toContain('이미 가입된');
    expect(authErrorText('something odd')).toContain('잠시 후');
  });
});
