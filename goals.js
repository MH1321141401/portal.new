App.register({ id: 'goals', title: 'Goals', icon: 'target', one: 'goal', toggle: 'Active',
  views: { Active: r => r.status !== 'Completed', Completed: r => r.status === 'Completed' },
  fields: [['title','Title','text'],['description','Description','area'],['category','Category','text'],['due','Target date','date'],['progress','Progress %','number'],['status','Status','select',['Active','Completed']]] });
