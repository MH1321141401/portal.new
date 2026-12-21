App.register({ id: 'tasks', title: 'Tasks', icon: 'list-checks', one: 'task', toggle: 'Pending',
  views: { Pending: r => r.status !== 'Completed', Completed: r => r.status === 'Completed', Overdue: r => r.status !== 'Completed' && r.due && r.due < today() },
  fields: [['title','Title','text'],['description','Description','area'],['category','Category','text'],['priority','Priority','select',['Medium','Low','High']],['due','Due date','date'],['status','Status','select',['Pending','Completed']]] });
