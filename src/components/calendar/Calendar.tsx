import GitHubCalendar from 'react-github-calendar';
import { useContent } from '../../contexts/ContentContext';
import './Calendar.css';

// These must stay in sync with --cal-level-0 … --cal-level-4 in src/App.css.
// The library takes a JS array, so it can't read the CSS custom properties directly.
const THEME = {
  dark: ['#383838', '#606060', '#8C8C8C', '#BABABA', '#EBEBEB'],
};

function Calendar() {
  const { profile } = useContent().content;
  return (
    <div className="calendar-card">
      <GitHubCalendar
        username={profile.githubUsername}
        colorScheme="dark"
        theme={THEME}
        fontSize={12}
        blockSize={11}
        blockMargin={4}
        labels={{ totalCount: 'This year, I achieved {{count}} contributions' }}
      />
    </div>
  );
}

export default Calendar;
