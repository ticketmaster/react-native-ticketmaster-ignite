import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import ChevronRight from '../assets/svg/ChevronRight';

export type SdkItemProps = {
  onPress: () => void;
  title: string;
  // Stable selector for UI automation, for items whose title is dynamic (e.g. `Get isLoggedIn: ${isLoggedIn}`)
  testID?: string;
  first?: boolean;
  last?: boolean;
};

const SdkButton = ({ item }: { item: SdkItemProps }): React.ReactElement => {
  return (
    <>
      <Pressable
        testID={item.testID ?? item.title}
        onPress={() => item.onPress && item.onPress()}
        style={({ pressed }) => [
          styles.item,
          item.first && styles.topItem,
          item.last && styles.bottomItem,
          {
            backgroundColor: pressed ? '#00000008' : 'white',
          },
        ]}
      >
        <Text style={styles.title}>{item.title}</Text>
        <View>
          <ChevronRight />
        </View>
      </Pressable>
    </>
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 12,
  },
  title: {
    fontSize: 16,
    color: 'black',
  },
  topItem: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  bottomItem: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
});

export default SdkButton;
