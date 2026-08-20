import GitHubCalendar from 'react-github-calendar';
import { profile } from '../../data/profile';
import './Calendar.css';

const THEME = {
  dark: ['#383838', '#606060', '#8C8C8C', '#BABABA', '#EBEBEB'],
};

function Calendar() {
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
