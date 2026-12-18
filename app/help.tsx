import Constants from "expo-constants";
import { Linking, Pressable, StyleSheet, Text } from "react-native";

import {
  Card,
  Page,
  PageHeading,
  SectionTitle,
} from "../src/components/ui/controls";
import { goBack } from "../src/hooks/navigation";
import { useLocalization } from "../src/localization/useLocalization";
import { useTheme } from "../src/theme/theme";

export default function HelpScreen() {
  const { t } = useLocalization();
  const theme = useTheme();
  const version = Constants.expoConfig?.version;
  const buildNumber = Constants.expoConfig?.extra?.buildNumber;
  const bodyStyle = [styles.body, { color: theme.text }];

  return (
    <Page>
      <PageHeading title={t.help.title} onBack={goBack} inline />
      <Card>
        <SectionTitle>{t.help.rulesTitle}</SectionTitle>
        {t.help.rules.map((rule) => (
          <Text key={rule} style={bodyStyle}>
            {rule}
          </Text>
        ))}
      </Card>
      <Card>
        <SectionTitle>{t.help.controlsTitle}</SectionTitle>
        <Text style={bodyStyle}>{t.help.controls}</Text>
        <Text style={bodyStyle}>{t.help.remaining}</Text>
      </Card>
      <Card>
        <SectionTitle>{t.help.aboutTitle}</SectionTitle>
        <Text style={bodyStyle}>{t.help.about}</Text>
        <Pressable
          accessibilityRole="link"
          onPress={() =>
            Linking.openURL(
              "https://luzhnyak.pp.ua/_sudoku/privacy-policy.html",
            )
          }
          hitSlop={8}
        >
          <Text style={[styles.privacyLink, { color: theme.primary }]}>
            {t.help.privacyPolicy}
          </Text>
        </Pressable>
        {version && (
          <Text style={[styles.version, { color: theme.muted }]}>
            {t.help.version(
              version,
              typeof buildNumber === "string" ? buildNumber : undefined,
            )}
          </Text>
        )}
        <Text style={[styles.dedication, { color: theme.primary }]}>
          {t.help.dedication}
        </Text>
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  body: { fontSize: 16, lineHeight: 24 },
  version: { fontSize: 13, fontWeight: "600" },
  dedication: {
    fontSize: 18,
    lineHeight: 29,
    fontWeight: "800",
    marginTop: 4,
    textAlign: "center",
  },
  privacyLink: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});
