import React from 'react';
import { Platform } from 'react-native';
import { TicketsSdkEmbedded } from '../src/TicketsSdkEmbedded';
import NativeAccountsSdk from '../src/specs/NativeAccountsSdk';
import { render } from '@testing-library/react-native';

const mockNativeAccountsSdk = NativeAccountsSdk as jest.Mocked<
  typeof NativeAccountsSdk
>;

describe('TicketsSdkEmbedded', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the TicketsSdkEmbedded component', () => {
    const { toJSON } = render(<TicketsSdkEmbedded style={{ flex: 1 }} />);

    expect(toJSON()).toBeTruthy();
  });

  describe('isFocused', () => {
    it('renders the component when isFocused is true', () => {
      const { toJSON } = render(<TicketsSdkEmbedded isFocused={true} />);

      expect(toJSON()).toBeTruthy();
    });

    it('renders null when isFocused is false', () => {
      const { toJSON } = render(<TicketsSdkEmbedded isFocused={false} />);

      expect(toJSON()).toBeNull();
    });

    it('remounts the component when isFocused becomes true again', () => {
      const { rerender, toJSON } = render(
        <TicketsSdkEmbedded isFocused={false} />
      );

      expect(toJSON()).toBeNull();

      rerender(<TicketsSdkEmbedded isFocused={true} />);

      expect(toJSON()).toBeTruthy();
    });
  });

  describe('notifyConfigurationRefreshed', () => {
    describe('ios', () => {
      it('calls notifyConfigurationRefreshed when isFocused transitions from false to true', () => {
        Platform.OS = 'ios';

        const { rerender } = render(<TicketsSdkEmbedded isFocused={false} />);

        expect(
          mockNativeAccountsSdk.notifyConfigurationRefreshed
        ).not.toHaveBeenCalled();

        rerender(<TicketsSdkEmbedded isFocused={true} />);

        expect(
          mockNativeAccountsSdk.notifyConfigurationRefreshed
        ).toHaveBeenCalledTimes(1);
      });

      it('does not call notifyConfigurationRefreshed on initial mount when focused', () => {
        Platform.OS = 'ios';

        render(<TicketsSdkEmbedded isFocused={true} />);

        expect(
          mockNativeAccountsSdk.notifyConfigurationRefreshed
        ).not.toHaveBeenCalled();
      });

      it('does not call notifyConfigurationRefreshed when isFocused transitions from true to false', () => {
        Platform.OS = 'ios';

        const { rerender } = render(<TicketsSdkEmbedded isFocused={true} />);

        rerender(<TicketsSdkEmbedded isFocused={false} />);

        expect(
          mockNativeAccountsSdk.notifyConfigurationRefreshed
        ).not.toHaveBeenCalled();
      });
    });

    describe('android', () => {
      it('does not call notifyConfigurationRefreshed when isFocused transitions from false to true', () => {
        Platform.OS = 'android';

        const { rerender } = render(<TicketsSdkEmbedded isFocused={false} />);

        rerender(<TicketsSdkEmbedded isFocused={true} />);

        expect(
          mockNativeAccountsSdk.notifyConfigurationRefreshed
        ).not.toHaveBeenCalled();
      });
    });
  });
});
