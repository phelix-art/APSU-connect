import { useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, View } from 'react-native';

import { TabHeader } from '@/components/layout/TabHeader';
import { Chip } from '@/components/ui/Chip';
import { OptionSheet } from '@/components/ui/OptionSheet';
import { QueryState } from '@/components/ui/QueryState';
import { SearchField } from '@/components/ui/SearchField';
import { ConnectButton } from '@/features/members/ConnectButton';
import { PersonRow } from '@/features/members/PersonRow';
import { useDiscoverFilters, useMemberSearch } from '@/features/members/queries';
import { useDebounce } from '@/hooks/useDebounce';
import { colors } from '@/theme';

const FILTERS = [
  { key: 'yearGroupId', list: 'year_groups', label: 'Year group' },
  { key: 'department', list: 'departments', label: 'Department' },
  { key: 'skillId', list: 'skills', label: 'Skill' },
] as const;

const NO_FILTERS = { yearGroupId: '', department: '', skillId: '' };

export default function DiscoverScreen() {
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState(NO_FILTERS);
  const [openFilter, setOpenFilter] = useState<(typeof FILTERS)[number] | null>(null);

  const query = useDebounce(text.trim());
  const filters = useDiscoverFilters();
  const results = useMemberSearch({ query, ...chosen });
  const members = results.data?.pages.flat() ?? [];

  return (
    <View style={styles.screen}>
      <FlatList
        data={members}
        keyExtractor={(member) => member.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        onEndReached={() => {
          if (results.hasNextPage && !results.isFetchingNextPage) results.fetchNextPage();
        }}
        refreshing={results.isRefetching && !results.isFetchingNextPage}
        onRefresh={results.refetch}
        ListHeaderComponent={
          <>
            <TabHeader title="Discover" subtitle="Find fellow APSUnians across every year group" />
            <SearchField
              placeholder="Search names, skills, departments"
              value={text}
              onChangeText={setText}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={styles.filterScroll}
              contentContainerStyle={styles.filters}>
              <Chip
                label="All"
                selected={!Object.values(chosen).some(Boolean)}
                onPress={() => setChosen(NO_FILTERS)}
              />
              {FILTERS.map((filter) => {
                const value = chosen[filter.key];
                const option = filters.data?.[filter.list].find(({ id }) => id === value);
                return (
                  <Chip
                    key={filter.key}
                    label={option?.name ?? filter.label}
                    selected={!!value}
                    onPress={() => setOpenFilter(filter)}
                  />
                );
              })}
            </ScrollView>
          </>
        }
        renderItem={({ item }) => (
          <PersonRow member={item} showSkills action={<ConnectButton member={item} />} />
        )}
        ListEmptyComponent={<QueryState query={results} empty="No one matches that search." />}
        ListFooterComponent={
          results.isFetchingNextPage ? <ActivityIndicator color={colors.green} /> : undefined
        }
      />
      {openFilter && (
        <OptionSheet
          isOpen
          title={openFilter.label}
          options={[{ id: '', name: 'Any' }, ...(filters.data?.[openFilter.list] ?? [])]}
          value={chosen[openFilter.key]}
          onClose={() => setOpenFilter(null)}
          onChange={(id) => setChosen({ ...chosen, [openFilter.key]: id })}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { gap: 12, paddingHorizontal: 20, paddingBottom: 20 },
  filterScroll: { marginHorizontal: -20 },
  filters: { gap: 8, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
});
